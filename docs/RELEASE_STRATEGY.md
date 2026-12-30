# Chiến Lược Release HYTANO Lên Cloudflare (Pages + Tunnel) & GitHub Actions CI/CD

> **Mục tiêu:** Đưa website thương hiệu gia đình Anh & Yến (**HYTANO**) từ môi trường Docker LAN (`192.168.1.21`) lên production toàn cầu trên **Cloudflare**, kết nối an toàn tới hạ tầng tự host trên Mini PC / Proxmox qua **Cloudflare Tunnel**, tự động hóa kiểm định & phát hành qua **GitHub Actions**.

---

## 1. Chốt kiến trúc Frontend Release trên Cloudflare

`web/` hiện dùng **Next.js 15 App Router** và đang cài `@cloudflare/next-on-pages` (gói này đã bị Cloudflare đánh dấu deprecated). Trước khi go-live cần chọn 1 trong 2 kiến trúc chính thức:

| Tiêu chí | Phương án A: Cloudflare Pages Static Export + Deploy Hook *(Khuyên dùng cho v1.0)* | Phương án B: `@opennextjs/cloudflare` (Cloudflare Workers) |
| :--- | :--- | :--- |
| **Cơ chế chạy** | Build Next.js ra HTML/CSS/JS tĩnh (`output: "export"`), phân phối 100% qua Cloudflare Pages CDN. | Chạy SSR/ISR đầy đủ trên Cloudflare Workers + Static Assets qua OpenNext adapter. |
| **Độ chịu lỗi khi Mini PC tắt** | **Sống 100% không độ trễ** — mọi trang, bài `/am-thuc` và danh sách sản phẩm đã nằm sẵn ở Edge CDN. | Vẫn sống nhờ fallback mock data trong `pocketbase.ts`, nhưng phát sinh độ trễ timeout khi ISR hết hạn. |
| **Cập nhật nội dung mới** | PocketBase kích hoạt hook `infra/pb_hooks/rebuild.pb.js` mỗi khi Anh/Yến lưu sản phẩm/bài viết → gọi GitHub Actions `repository_dispatch` tự rebuild trong ~45–60 giây. | Cập nhật tự động sau tối đa 5 phút (`revalidate: 300`), không cần rebuild. |
| **Chi phí & độ gọn** | Miễn phí không giới hạn băng thông, 0 rủi ro tương thích Edge Runtime, workflow CI/CD cực gọn. | Miễn phí gói Workers Free (100k req/ngày), cần thêm `wrangler.jsonc` và KV/R2 cache cho ISR. |
| **Khi nào chọn** | Tối ưu nhất cho 6 tháng đầu (Affiliate, danh bạ kênh, blog ẩm thực, SEO). | Nâng cấp khi mở khu vực đăng nhập thành viên, giỏ hàng hoặc tài liệu VIP private. |

**Lộ trình chuyển đổi nhẹ sang Phương án A (nếu chốt):**
1. Đổi đọc query `?nhom=` ở `/do-dung` sang client-side (`useSearchParams` bọc trong `<Suspense>`) để tương thích `output: "export"`.
2. Giữ `generateStaticParams()` ở `/am-thuc/[slug]` để tự build toàn bộ bài viết từ PocketBase tại thời điểm CI chạy.
3. Gỡ `@cloudflare/next-on-pages`, thêm chế độ `CF_PAGES_EXPORT=1` trong `web/next.config.mjs` (song song với `DOCKER_BUILD=1` cho Docker).

---

## 2. Kiến trúc Cloudflare Tunnel & Bảo mật Zero Trust (Mini PC / Proxmox)

Tách rạch ròi giữa `docker-compose.local.yml` (test LAN `192.168.1.21:3110–3116`) và `infra/docker-compose.yml` (production 24/7 trên Mini PC). **Tuyệt đối không mở port trên router nhà**; mọi dịch vụ đi ra ngoài qua `cloudflared` nằm chung mạng Docker `hytano-net`:

| Subdomain / Hostname | Origin đích | Quyền truy cập & Lớp bảo vệ Zero Trust |
| :--- | :--- | :--- |
| Domain chính *(+ 301 từ `www`)* | **Cloudflare Pages** | Public 100%, SSL/TLS chế độ **Full (Strict)**, bật Brotli, chuẩn hóa 301 về 1 host duy nhất cho SEO. |
| Subdomain `api` | Tunnel → `http://pocketbase:8090` | **Khóa đường dẫn Admin `/_/*` bằng Cloudflare Access Email OTP** (chỉ cho phép 2 email của Anh & Yến). Giữ `/api/*` public read-only + bật Rate Limit + Cloudflare Cache Rule 7–30 ngày cho `/api/files/*` (ảnh `?thumb=`) để gánh tải khi video viral. |
| Subdomain `bep` | Tunnel → `http://mealie:9000` | Public read-only các công thức gia đình chia sẻ; giữ `ALLOW_SIGNUP=false`. |
| Subdomain `stats` | Tunnel → `http://umami:3000` | **Khóa dashboard bằng Cloudflare Access OTP**, mở ngoại lệ (Bypass) duy nhất cho `/script.js` và `/api/send` để frontend gửi event click Shopee Aff & Software Refer. |
| Subdomain `lab` *(Pha mở rộng)* | Cloudflare Pages / Docs | Kho lưu file `docker-compose`, sơ đồ đấu nối DIY/Camera và trang đích cho mã QR in trên bao bì sản phẩm giai đoạn sau. |

**Nguyên tắc bảo vệ & sao lưu Mini PC:**
- Không mở cổng SSH 22 ra internet; dùng **Cloudflare Tunnel SSH** hoặc **Tailscale** khi cần quản trị từ xa.
- Lập lịch backup tự động hàng đêm (`Restic` / `Rclone`) nén `infra/data/` (dùng PocketBase backup API + `pg_dump` cho `umami-db` + dữ liệu Mealie) đẩy lên **Cloudflare R2** (miễn phí 10 GB/tháng, 0 phí egress) hoặc Google Drive.

---

## 3. Kiến trúc GitHub Actions CI/CD (3 Workflows)

Áp dụng quy trình **Trunk-Based (`main` + feature branch/PR)** với 3 workflow:

### 3.1. `ci-pr.yml` — Kiểm định tự động mọi Pull Request
- **`web-quality`:** `npm ci` (có cache npm) → `npx tsc --noEmit` → `npm run lint` → `npm run build` trong `web/`.
- **`infra-audit`:** Chạy `docker compose -f infra/docker-compose.yml config --no-interpolate --format json > compose.json` rồi chạy `python3 -P skills/docker-compose-config-auditor/scripts/compose_audit.py compose.json --fail-on medium`. Tự động chặn merge nếu lỡ lộ secret, quên pin tag image hoặc mở port database.
- **`preview-pages`:** Build và đẩy bản xem trước lên Cloudflare Pages Preview với `NEXT_PUBLIC_NOINDEX=true` (tránh Google index URL nháp `*.pages.dev`).

### 3.2. `deploy-pages.yml` — Phát hành Production lên Cloudflare Pages
Kích hoạt từ 3 nguồn:
1. Push vào `main` có thay đổi trong `web/**`.
2. Sự kiện `repository_dispatch` (`event_type: pocketbase-content-updated`) do PocketBase hook (`infra/pb_hooks/rebuild.pb.js`) gửi mỗi khi Anh/Yến thêm hoặc sửa sản phẩm/kênh/bài viết.
3. Chạy thủ công qua `workflow_dispatch`.

Các bước thực thi:
1. Build `web/` bằng biến môi trường từ GitHub Environment `production` (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_POCKETBASE_URL`, `NEXT_PUBLIC_MEALIE_URL`, `NEXT_PUBLIC_UMAMI_SRC`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_NOINDEX=false`).
2. Deploy bằng `cloudflare/wrangler-action@v3` với `CLOUDFLARE_API_TOKEN` (quyền tối thiểu `Cloudflare Pages: Edit`) và `CLOUDFLARE_ACCOUNT_ID`.
3. **Post-Deploy Smoke Test:** Kiểm tra HTTP `200` cho `/`, `/do-dung`, `/kenh`, `/phan-mem`, `/am-thuc`, `/sitemap.xml`, `/robots.txt`, `/llms.txt` và xác nhận trang production **không dính thẻ `noindex`**.

### 3.3. `deploy-infra.yml` — Kiểm toán & Đồng bộ Mini PC *(Tùy chọn)*
Kích hoạt khi `infra/**` thay đổi trên `main`:
1. Chạy lại `compose_audit.py --fail-on medium` trên GitHub Runner tiêu chuẩn.
2. *(Tùy chọn)* Job deploy chạy trên **GitHub Self-Hosted Runner** đặt trong LXC Proxmox (chỉ tạo kết nối outbound lên GitHub, tag `[self-hosted, hytano-minipc]`) thực hiện `git pull` → backup nóng dữ liệu → `docker compose up -d --remove-orphans` → kiểm tra trạng thái `healthy`.

---

## 4. Danh sách GitHub Secrets & Variables cần khai báo

| Tên biến | Loại (Secret / Variable) | Giá trị / Quyền tối thiểu |
| :--- | :--- | :--- |
| `CLOUDFLARE_API_TOKEN` | Secret | API Token chỉ cấp quyền `Account > Cloudflare Pages > Edit` |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Account ID trên Cloudflare Dashboard |
| `CLOUDFLARE_PAGES_PROJECT` | Variable | Tên project Cloudflare Pages (vd: `hytano-web`) |
| `PROD_SITE_URL` | Variable | URL domain chính production (vd: `https://hytano.com`) |
| `PROD_POCKETBASE_URL` | Variable | URL subdomain `api` production |
| `PROD_MEALIE_URL` | Variable | URL subdomain `bep` production |
| `PROD_UMAMI_SRC` | Variable | URL script Umami trên subdomain `stats` |
| `PROD_UMAMI_WEBSITE_ID` | Variable | Website ID tạo trong dashboard Umami |
| `GH_REBUILD_PAT` *(trên Mini PC `.env`)* | Env Mini PC | Fine-grained PAT chỉ cấp quyền `Contents: Read & Write` (hoặc `Actions: Write`) để PocketBase hook gửi `repository_dispatch` |

---

## 5. Lộ trình triển khai 4 Sprint gắn với Hệ sinh thái HYTANO

- **Sprint 1 (Tuần 1 — Go-Live hạ tầng & CI/CD):**
  - Chốt Phương án A hoặc B cho Cloudflare Pages, khởi tạo GitHub Private Repo, cấu hình Secrets/Variables và chạy xanh `ci-pr.yml` + `deploy-pages.yml`.
  - Triển khai `infra/docker-compose.yml` trên Mini PC, nối Cloudflare Tunnel cho `api`, `bep`, `stats`, bật Access OTP khóa Admin và import `infra/pb_schema.json`.
  - Kích hoạt `infra/pb_hooks/rebuild.pb.js` để lưu bài trên PocketBase là web tự cập nhật trong ~1 phút.
- **Sprint 2 (Tuần 2 — Nối phễu Video ngắn & Link rút gọn `/go/[slug]`):**
  - Thêm cơ chế link rút gọn thương hiệu `/go/[slug]` (sinh file `_redirects` tự động từ PocketBase khi build) để thả vào bình luận ghim Facebook Reels / YouTube Shorts / Chatbot Messenger — tránh Facebook bóp reach và dễ đổi shop mới khi hết hàng mà không hỏng video cũ.
  - Gắn Bio các kênh mặt tiền trỏ đúng nhóm mục tiêu (`@hytanolab` → `/do-dung?nhom=anh-diy-tech`, `@yenmuado` → `/do-dung?nhom=yen-gia-dung`, `@sau9gionhat` → `/do-dung?nhom=phim-nhat-sach`) để Umami đo chuyển đổi từng kênh.
  - Kết nối Google Sheets (`Flow Aff Studio`) hoặc n8n tự đẩy bản ghi nháp (`published: false`) vào PocketBase mỗi khi hoàn thiện kịch bản video mới.
- **Sprint 3 (Tuần 3–4 — SEO, Backup & Kiểm định thương mại):**
  - Nộp `sitemap.xml` lên Google Search Console, đăng 4–6 bài trụ cột đầu tiên trên `/am-thuc` (kèm liên kết 2 chiều sang Mealie), thiết lập backup hàng đêm lên Cloudflare R2.
  - Cài `Agentic-SEO-Skill` ở mức global để chạy audit E-E-A-T, Schema và Core Web Vitals trên URL production thực tế.
- **Sprint 4 (Tháng 2–6 — Mở rộng `HYTANO Lab` & Chuẩn bị Gian hàng riêng):**
  - Dùng dữ liệu click Umami + doanh số Affiliate lọc top 3–5 sản phẩm thắng, mở chuyên mục `lab` lưu tài liệu DIY/Self-host và làm trang đích cho mã QR trên bao bì giai đoạn tách gian hàng `HYTANO Tech` / `HYTANO Home`.
