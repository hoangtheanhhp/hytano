# HYTANO Self-Host Backend (Mini PC / Proxmox)

Stack này chạy toàn bộ backend tự host cho hệ sinh thái **HYTANO**, đã được rà soát & hardening bởi `selfhost-devops-engineer` (`0 high / 0 medium / 0 low` theo `compose_audit.py`), kết nối ra ngoài an toàn qua **Cloudflare Tunnel** (không cần mở port router).

## 1. Khởi chạy nhanh

```bash
cd infra
cp .env.example .env

# Sinh sẵn khóa bảo mật 32 ký tự hex cho PB_ENCRYPTION_KEY:
openssl rand -hex 16
# Sinh mật khẩu DB & APP_SECRET cho Umami:
openssl rand -hex 24

# Kiểm tra cú pháp Compose trước khi chạy (giữ --no-interpolate để không lộ secret):
docker compose config --no-interpolate > /dev/null

# Nếu đã có cloudflared chạy riêng trên Proxmox/Mini PC:
docker compose up -d

# Nếu muốn chạy kèm container cloudflared trong stack này:
docker compose --profile tunnel up -d
```

## 2. Import bảng dữ liệu PocketBase 1-Click & Bật Auto-Rebuild Hook
1. Mở giao diện Admin trên Mini PC qua SSH port-forward (`ssh -L 3115:127.0.0.1:3115 user@mini-pc`) hoặc qua `https://api.hytano.com/_/` (đã gắn Cloudflare Access OTP) để tạo tài khoản Superuser đầu tiên.
2. Vào **Settings → Import collections**.
3. Chọn nút **Load from JSON file** và trỏ tới `infra/pb_schema.json`.
4. Bấm **Review → Confirm and import** để tạo sẵn các bảng nội dung (`affiliate_products`, `social_channels`, `software_referrals`, `food_articles`, `short_links`, `lab_guides`).
5. Copy `infra/pb_hooks/rebuild.pb.js` vào `infra/data/pocketbase/pb_hooks/rebuild.pb.js` và điền `GH_REBUILD_REPO`, `GH_REBUILD_TOKEN` trong `infra/.env` để mỗi lần thêm/sửa bài tự động trigger GitHub Actions rebuild Cloudflare Pages.

## 3. Định tuyến Subdomain qua Traefik (đã gắn sẵn trong `docker-compose.yml`)

Main domain `hytano.com` chạy riêng trên **Cloudflare Pages**; các subdomain backend tự host đi qua **Traefik** (`traefik-network`, entrypoint `web`, kèm header `X-Forwarded-Proto: https`) sau `traefik-cloudflared-hytano-1`:

| Subdomain | Service đích (Traefik Docker) | Loopback nội bộ | Mục đích |
| :--- | :--- | :--- | :--- |
| `api.hytano.com` | `hytano-pocketbase` (`8090`) | `127.0.0.1:3115` | PocketBase API & Trang Admin (`/_/`) |
| `bep.hytano.com` | `hytano-mealie` (`9000`) | `127.0.0.1:3116` | Mealie — Kho công thức bếp nhà Anh & Yến |
| `stats.hytano.com` | `hytano-umami` (`3000`) | `127.0.0.1:3111` | Umami Analytics theo dõi traffic & click Aff |

*(Lưu ý: Trên Mini PC đã có sẵn `traefik` + `traefik-cloudflared-hytano-1`, nên chỉ cần chạy `docker compose up -d` là Traefik tự nhận 3 subdomain qua labels — không cần bật `--profile tunnel`. Trên Cloudflare Zero Trust Tunnel, đảm bảo 3 hostname trên hoặc `*.hytano.com` đang trỏ về `http://traefik:80`.)*

## 4. Kiểm toán lại cấu hình sau mỗi lần chỉnh sửa
```bash
cd infra
docker compose config --no-interpolate --format json > compose.json
python3 -P ../skills/docker-compose-config-auditor/scripts/compose_audit.py compose.json --fail-on medium
rm -f compose.json
```

## 5. Bảo mật & Backup
- **Cloudflare Access OTP:** Trên Cloudflare Zero Trust → **Access → Applications**, chặn đường dẫn `/_/*` trên subdomain `api` bằng Email OTP của hai vợ chồng; giữ nguyên `/api/*` public read-only cho Cloudflare Pages.
- **Cô lập Database:** `umami-db` chạy riêng trên mạng `umami-internal` (`internal: true`), không mở port host và không truy cập được từ `pocketbase`/`mealie`/`cloudflared`.
- **Giới hạn RAM tổng (~2.4 GB):** `pocketbase` 256M + `mealie` 1000M + `umami` 512M + `umami-db` 512M + `cloudflared` 128M, kèm xoay vòng log `10m x 3` bảo vệ SSD Mini PC.
- **Backup tự động:** Đồng bộ `./data/` mỗi đêm bằng Restic/Rclone (nên chạy `pg_dump` cho `umami-db` trước khi sao lưu).
