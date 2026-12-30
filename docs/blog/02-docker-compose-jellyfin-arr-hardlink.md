---
title: "Dựng trọn bộ Jellyfin + *Arr Suite bằng Docker Compose trong 30 phút (và lỗi chí mạng khiến 90% người mới bị nhân đôi ổ cứng)"
slug: "docker-compose-jellyfin-arr-suite-tranh-loi-nhan-doi-o-cung"
category: "Self-Host / Proxmox"
date: "2026-12-28"
author: "Thế Anh (HYTANO)"
reading_time: "7 phút"
related_short_slug: "minipc-n100"
---

# Dựng trọn bộ Jellyfin + *Arr Suite bằng Docker Compose trong 30 phút (và lỗi chí mạng khiến 90% người mới bị nhân đôi ổ cứng)

Hồi đầu mới dựng bộ *Arr Suite trên con Mini PC, mình cũng từng dính một cú ngớ ngẩn: ổ cứng rõ ràng còn trống hơn 2TB, vậy mà cứ thêm phim mới là thấy dung lượng tụt gấp đôi, ổ cứng kêu rẹt rẹt suốt ngày dù chẳng ai xem.

Hóa ra đây là **lỗi kinh điển mà 90% người mới dùng Docker cho *Arr Suite đều dính ở Bước 1**. Trước khi copy file `docker-compose.yml` về chạy, các bác đọc thật kỹ phần này để đỡ phải đập đi làm lại.

## Lỗi chí mạng: Tuyệt đối KHÔNG chia 3 volume rời trong Docker

Theo thói quen thông thường, nhiều bác hay mount vào Docker kiểu này:
- `/mnt/hdd/downloads:/downloads`
- `/mnt/hdd/movies:/movies`
- `/mnt/hdd/tv:/tv`

Nhìn thì có vẻ gọn mắt, nhưng bên trong container Linux, 3 đường dẫn đó bị hiểu là **3 ổ đĩa (filesystem) khác nhau**. Kết quả là mỗi khi Sonarr hay Radarr sắp xếp xong một tệp 20GB từ thư mục `downloads` sang `movies`, nó không thể tạo **Hardlink** (liên kết cứng tức thì) mà phải **copy nguyên si thêm một bản 20GB nữa** — vừa tốn gấp đôi ổ cứng, vừa cày nát tuổi thọ đĩa.

**Cách làm chuẩn (theo TRaSH Guides):** Gom tất cả vào **một gốc `/data` duy nhất** ở máy chủ, rồi truyền đúng một dòng `- /mnt/media-hdd/data:/data` vào các container cần xử lý tệp:

```text
/mnt/media-hdd/data/
├── downloads/          # Thư mục tạm cho trình tải/nhập dữ liệu
│   ├── movies/
│   └── tv/
└── media/              # Thư viện sạch để Jellyfin đọc
    ├── movies/
    └── tv/
```

Làm đúng cấu trúc này, mọi thao tác di chuyển/liên kết tệp diễn ra trong **chưa tới 1 giây** và không tốn thêm 1MB dung lượng thừa nào.

## File `docker-compose.yml` tinh gọn cho Mini PC N100

Bản này đã khóa sẵn phiên bản (tránh dùng `:latest` tự nhảy bản làm lỗi DB), giới hạn RAM hợp lý để chạy êm trên Mini PC 16GB RAM và mở sẵn thiết bị `/dev/dri` để **Jellyfin dùng Intel QuickSync** giải mã 4K mượt mà mà CPU chỉ ăn khoảng 10–15%:

```yaml
name: hytano-media

services:
  jellyfin:
    image: jellyfin/jellyfin:10.10.3
    restart: unless-stopped
    user: "1000:1000"
    group_add:
      - "109" # Thay bằng ID nhóm 'render' trên máy bạn (chạy: getent group render)
    devices:
      - /dev/dri:/dev/dri # Bật Intel QuickSync Hardware Transcoding trên N100
    environment:
      TZ: Asia/Ho_Chi_Minh
    volumes:
      - ./config/jellyfin:/config
      - ./cache/jellyfin:/cache
      - /mnt/media-hdd/data/media:/data/media:ro
    ports:
      - "192.168.1.21:8096:8096" # Đổi sang IP LAN máy chủ của bạn
    deploy:
      resources:
        limits:
          memory: 2048M
    networks:
      - media-net

  jellyseerr:
    image: fallenbagel/jellyseerr:2.2.3
    restart: unless-stopped
    environment:
      TZ: Asia/Ho_Chi_Minh
    volumes:
      - ./config/jellyseerr:/app/config
    ports:
      - "192.168.1.21:5055:5055"
    deploy:
      resources:
        limits:
          memory: 512M
    networks:
      - media-net

  prowlarr:
    image: lscr.io/linuxserver/prowlarr:1.28.2
    restart: unless-stopped
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Asia/Ho_Chi_Minh
    volumes:
      - ./config/prowlarr:/config
    ports:
      - "127.0.0.1:9696:9696"
    deploy:
      resources:
        limits:
          memory: 512M
    networks:
      - media-net

  sonarr:
    image: lscr.io/linuxserver/sonarr:4.0.11
    restart: unless-stopped
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Asia/Ho_Chi_Minh
    volumes:
      - ./config/sonarr:/config
      - /mnt/media-hdd/data:/data
    ports:
      - "127.0.0.1:8989:8989"
    deploy:
      resources:
        limits:
          memory: 512M
    networks:
      - media-net

  radarr:
    image: lscr.io/linuxserver/radarr:5.16.3
    restart: unless-stopped
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Asia/Ho_Chi_Minh
    volumes:
      - ./config/radarr:/config
      - /mnt/media-hdd/data:/data
    ports:
      - "127.0.0.1:7878:7878"
    deploy:
      resources:
        limits:
          memory: 512M
    networks:
      - media-net

  bazarr:
    image: lscr.io/linuxserver/bazarr:1.5.1
    restart: unless-stopped
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Asia/Ho_Chi_Minh
    volumes:
      - ./config/bazarr:/config
      - /mnt/media-hdd/data/media:/data/media
    ports:
      - "127.0.0.1:6767:6767"
    deploy:
      resources:
        limits:
          memory: 512M
    networks:
      - media-net

networks:
  media-net:
    driver: bridge
```

> **Mẹo bảo mật nhỏ cho các bác:** Các trang quản trị kỹ thuật (`prowlarr`, `sonarr`, `radarr`, `bazarr`) khóa cứng ở `127.0.0.1` (cần chỉnh thì SSH port-forward hoặc qua VPN nội bộ), chỉ mở `jellyfin` (`:8096`) và `jellyseerr` (`:5055`) ra IP LAN cho TV phòng khách và điện thoại vợ dùng.

## 4 bước nối dây bên trong sau khi `docker compose up -d`

1. **Bật Hardware Transcoding trên Jellyfin:** Vào *Dashboard → Playback → Transcoding* → chọn **Intel QuickSync (QSV)**, tích bật giải mã H.264 / HEVC / AV1 (chip N100 hỗ trợ giải mã phần cứng AV1 cực ngon).
2. **Nối Prowlarr vào Sonarr & Radarr:** Vào *Prowlarr → Settings → Apps*, thêm Sonarr (`http://sonarr:8989`) và Radarr (`http://radarr:7878`) kèm API Key lấy trong phần *Settings → General* của từng app.
3. **Bật Hardlinks & đặt thư mục gốc:** Trong cả Sonarr và Radarr, vào *Settings → Media Management* → tích chọn **Use Hardlinks instead of Copy**, trỏ Root Folder lần lượt về `/data/media/tv` và `/data/media/movies`.
4. **Kết nối Bazarr & Jellyseerr:** Trỏ Bazarr vào Sonarr/Radarr, đặt ngôn ngữ ưu tiên là **Vietnamese** (và thêm **Japanese** nếu bạn hay xem phim Nhật cần luyện nghe); cuối cùng mở Jellyseerr đăng nhập bằng chính tài khoản Jellyfin và nối về Sonarr/Radarr là xong toàn bộ luồng tự động.

👉 Đọc tiếp **Bài 3**: [Sau 3 tháng dùng rạp phim tự host tại nhà — Đừng đẩy Jellyfin qua Cloudflare Tunnel](./03-kinh-nghiem-3-thang-jellyfin-tailscale.md).
