# Kế Hoạch Xây Dựng Website Hệ Sinh Thái Gia Đình Anh & Yến (HYTANO)

> **Định vị:** "Đại bản doanh" (Ecosystem Hub) và tạp chí điện tử chính thức của gia đình **Hoàng Thế Anh & Hoàng Thị Yến (HYTANO)** — gom toàn bộ đồ dùng Shopee Affiliate đã kiểm chứng, danh bạ kênh mạng xã hội, phần mềm đang giới thiệu (Refer) và nhật ký ẩm thực/bếp nhà về một mái nhà chung.

---

## 1. Kiến trúc hệ thống đã chốt (Hybrid: Edge Frontend + Self-Host Mini PC)

| Thành phần | Công nghệ / Dịch vụ | Triển khai | Subdomain dự kiến | Vai trò |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Web** | **Next.js 15 (App Router) + Tailwind CSS** | **Cloudflare Pages** (Free tier) | Domain chính (`HYTANO`) | Tốc độ tải cực nhanh toàn cầu, không lo sập khi Mini PC ở nhà mất điện/bảo trì. |
| **Backend & Admin CMS** | **PocketBase** (Docker) | **Mini PC / Proxmox** qua Cloudflare Tunnel | Subdomain `api` | Trang quản trị tự host (path `/_/`) cực gọn để cả Anh và Yến tự thêm/sửa link Shopee, kênh SNS, bài viết không cần đụng code. |
| **Kho Công Thức Nấu Ăn** | **Mealie** (Docker) | **Mini PC / Proxmox** qua Cloudflare Tunnel | Subdomain `bep` | Quản lý định lượng nguyên liệu, thực đơn tuần, chế độ nấu ăn trên điện thoại (Cooking Mode). |
| **Đo lường Traffic & Click** | **Umami Analytics** (Docker) | **Mini PC / Proxmox** qua Cloudflare Tunnel | Subdomain `stats` | Đếm lượt xem trang và lượt click từng link Shopee Affiliate / Software Refer, nhẹ, không dính banner cookie. |

---

## 2. Cấu trúc nội dung & 4 Tab chính

1. **Trang chủ (`/`) — Ecosystem Hub:**
   - Giới thiệu ngắn gọn tinh thần gia đình Anh & Yến (dân IT DIY + vợ chọn đồ gia dụng thực tế).
   - Hiển thị 4 khối nổi bật theo nhịp tạp chí Nhật (`No. 01` → `No. 04`) dẫn sâu vào từng tab và sang kho công thức Mealie tự host.
2. **Tab 1 — Đồ dùng Shopee Affiliate (`/do-dung`):**
   - Lọc theo nhóm: *Yến Gia Dụng*, *Anh DIY & Tech*, *Sách & Phim Nhật*.
   - Mỗi thẻ ghi rõ: Giá tham khảo, 1 câu review thực tế ("Đáng tiền khen, phí tiền chê"), badge người kiểm chứng và nút mở link Shopee có gắn `data-umami-event` để đo chuyển đổi.
3. **Tab 2 — Hệ kênh SNS & Fanpage (`/kenh`):**
   - Danh bạ xác thực toàn bộ tài sản số tránh giả mạo:
     - **HYTANO • Thế Anh IT** (`@hytanolab` — YouTube, TikTok, FB)
     - **Yến Mua Đồ** (`@yenmuado` — TikTok, Shopee Video, FB Page)
     - **Sau 9 Giờ Nhật** (`@sau9gionhat` — FB Page, TikTok, Instagram, Threads) + Group **Trong Hẻm Dorama**
     - **Gia đình Anh Yến** (Instagram đời thường)
4. **Tab 3 — Phần mềm & Công cụ Refer (`/phan-mem`):**
   - Chia nhóm *Self-Host*, *Cloud / VPS*, *AI & Content*, *Tài chính / Tiện ích*.
   - Nêu rõ ưu đãi người đăng ký nhận được (credit miễn phí, giảm giá) và lý do thực tế gia đình đang dùng.
5. **Tab 4 — Ẩm thực & Bếp nhà (`/am-thuc` + Subdomain Mealie):**
   - **Bài viết chia sẻ / Review quán ngon Hải Phòng / Câu chuyện bữa cơm:** Đăng trực tiếp tại `/am-thuc` để ăn SEO Google về domain chính.
   - **Công thức & Nguyên liệu nấu ăn chi tiết:** Đặt trên app self-host **Mealie** (subdomain `bep`) và gắn liên kết hai chiều từ cuối mỗi bài blog.

---

## 3. Chiến lược chống lỗi giao diện AI mặc định (UI Taste: Washi Editorial)

Áp dụng bộ luật thiết kế trong `skills/washi-editorial.mdc` và `docs/HYTANO_UI_TASTE_SKILL.md`:
- **Nói KHÔNG với "AI Slop":** Cấm nền đen bóng + gradient tím/xanh SaaS, cấm card kính mờ (glassmorphism), cấm bo góc bong bóng (`rounded-3xl`), cấm icon 3D sặc sỡ.
- **Tỷ lệ màu 60 / 30 / 10 kiểu tạp chí Nhật (*Casa BRUTUS*, *Kinfolk*):**
  - 60% nền giấy kem ấm `washi-100` (`#F6F2EA`) & `washi-50` (`#FBF9F5`) kèm hạt giấy cực nhẹ.
  - 30% chữ mực than `sumi-900` (`#1D1B18`) & `sumi-700` (`#423E38`) cùng đường kẻ hairline `1px`.
  - 10% điểm nhấn đỏ son con dấu Hanko `shuiro` (`#B83B2A`), phối cùng `matcha` (`#4F644A`, Ẩm thực) và `ai` (`#2E435A`, DIY/Tech).

---

## 4. Lộ trình triển khai 4 pha

- **Pha 1 — Hạ tầng Self-host (`infra/`):** Chạy `docker compose up -d` trên Mini PC, nối Cloudflare Tunnel cho 3 subdomain (`api`, `bep`, `stats`), bật Cloudflare Access OTP khóa khu vực Admin (path `/_/*`), import `infra/pb_schema.json` vào PocketBase.
- **Pha 2 — Giao diện Next.js (`web/`):** Chạy local `npm install && npm run dev`, tinh chỉnh ảnh thật/logo gia đình, nối dữ liệu trực tiếp từ PocketBase API qua biến môi trường `NEXT_PUBLIC_POCKETBASE_URL`.
- **Pha 3 — Deploy Cloudflare Pages:** Đẩy repo lên GitHub, nối Cloudflare Pages (`pages:build`), cấu hình custom domain và gắn script Umami tracking click.
- **Pha 4 — Vận hành gia đình:** Tạo tài khoản Admin riêng cho Yến trên PocketBase để tự thêm link Shopee hàng ngày và tự thêm công thức trên Mealie.
