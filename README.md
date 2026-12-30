# HYTANO — Workspace Gia Đình Anh & Yến

Monorepo gồm 2 phần tách biệt:
- `infra/`: Stack Docker chạy trên Mini PC / Proxmox (PocketBase Admin + Mealie + Umami + Cloudflare Tunnel).
- `web/`: Website Next.js 15 App Router + Tailwind CSS chuẩn gu **Washi Editorial**, deploy lên Cloudflare Pages.

```text
.
├── PLAN_HYTANO.md                 # Bản kế hoạch kiến trúc & nội dung tổng thể
├── TASK_PLAN.md                   # Danh sách việc cần làm theo từng pha
├── skills/
│   └── washi-editorial.mdc        # Quy tắc khóa UI Taste (copy vào .cursor/rules/ nếu dùng Cursor)
├── docs/
│   └── HYTANO_UI_TASTE_SKILL.md   # Bộ tiêu chuẩn giao diện Washi Editorial
├── infra/
│   ├── docker-compose.yml         # PocketBase + Mealie + Umami + Postgres + Cloudflared
│   ├── pb_schema.json             # File import 1-click tạo đủ 4 bảng trên PocketBase Admin
│   ├── env.example                # Copy thành .env trên Mini PC
│   └── README.md
└── web/
    ├── package.json
    ├── next.config.mjs
    ├── tailwind.config.ts
    ├── postcss.config.mjs
    ├── tsconfig.json
    ├── env.local.example          # Copy thành .env.local khi chạy dev
    └── src/
        ├── app/
        │   ├── layout.tsx         # Newsreader + Be Vietnam Pro + JetBrains Mono
        │   ├── globals.css        # Washi grain + editorial-rule + hanko-stamp
        │   ├── page.tsx           # Trang chủ Ecosystem Hub
        │   ├── do-dung/page.tsx   # Tab Shopee Affiliate
        │   ├── kenh/page.tsx      # Tab Hệ kênh SNS, Fanpage, TikTok, IG, Threads
        │   ├── phan-mem/page.tsx  # Tab Phần mềm Refer
        │   └── am-thuc/page.tsx   # Tab Blog Ẩm thực + Cầu nối Mealie
        ├── components/
        └── lib/pocketbase.ts      # Kết nối PocketBase API + fallback dữ liệu mẫu
```

## Khởi chạy nhanh

### 1. Backend Self-host (Mini PC / Proxmox)
```bash
cd infra
cp env.example .env
# Điền PB_ENCRYPTION_KEY (32 ký tự: openssl rand -hex 16) và mật khẩu DB
docker compose up -d
```
Sau đó mở trang quản trị PocketBase trên Mini PC (cổng `3015`, đường dẫn `/_/`) → **Settings → Import collections** → chọn file `infra/pb_schema.json`.

### 2. Frontend Next.js (Dev cục bộ / Cloudflare Pages)
```bash
cd web
cp env.local.example .env.local
npm install
npm run dev
```
