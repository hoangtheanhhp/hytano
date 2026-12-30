# Task Plan
Last Updated: 2026-12-27T18:43:24.982Z

# TASK PLAN — HYTANO (Hệ sinh thái Gia đình Anh & Yến)

- [x] Khởi tạo bản kế hoạch kiến trúc tổng thể (`PLAN_HYTANO.md`)
- [x] Tạo bộ luật UI Taste chống giao diện AI mặc định (`skills/washi-editorial.mdc`, `docs/HYTANO_UI_TASTE_SKILL.md`)
- [x] Tạo hạ tầng Docker self-host cho Mini PC (`infra/docker-compose.yml`, `infra/env.example`, `infra/README.md`, `infra/pb_schema.json`)
- [x] Khởi tạo khung dự án Next.js 15 + Tailwind CSS chuẩn gu Washi Editorial (`web/`)
- [x] Import hệ thống Skills (`skills/*/SKILL.md`) và 4 Specialist Agents (`AGENTS.md`, `agents/*.md`)
- [x] Chạy `docker-compose-config-auditor` kiểm tra & hardening `infra/docker-compose.yml` (`0/0/0`)
- [x] Hoàn thiện tính năng `web/` (bộ lọc `/do-dung`, trang chi tiết `/am-thuc/[slug]`, 404, `sitemap.ts`, `robots.ts`, `llms.txt`) và build thành công
- [x] Tạo `web/Dockerfile` (multi-stage dev + standalone runner) & `docker-compose.local.yml` chạy local bằng Docker (kiểm toán `0/0/0`, mở LAN `192.168.1.21:3110–3116`)
- [x] Viết chiến lược release Cloudflare Pages + Tunnel + GitHub Actions (`docs/RELEASE_STRATEGY.md`) & PocketBase webhook (`infra/pb_hooks/rebuild.pb.js`)
- [x] Tạo bộ workflow GitHub Actions (`.github/workflows/ci-pr.yml`, `deploy-pages.yml`, `deploy-infra.yml`)
- [x] Chốt & triển khai Phương án A (`output: "export"` tĩnh trên Cloudflare Pages) + hệ thống link rút gọn `/go/[slug]` & tự sinh `_redirects`
- [x] Triển khai Gói A (Hoàn thiện Web 100%): `/lab`, `/lab/[slug]`, `/gioi-thieu`, Favicon SVG + OG Image, Active Navbar + mobile menu, bộ lọc `/kenh` & `/phan-mem`, `seed-pocketbase.mjs`, `backup-minipc.sh`, `gitignore.example`
- [x] Viết & nạp trọn bộ 3 bài blog series Jellyfin + *Arr Suite self-host (`docs/blog/01..03*.md`, `web/src/lib/pocketbase.ts`, `infra/scripts/seed-pocketbase.mjs`) và build kiểm chứng
- [ ] Cấu hình `.env` trên Mini PC, chạy `docker compose up -d`, import `infra/pb_schema.json` + chạy `seed-pocketbase.mjs` và bật Cloudflare Access OTP
- [ ] Đẩy repo lên GitHub & chạy phát hành production lên Cloudflare Pages
