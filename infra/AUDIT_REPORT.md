# Docker Compose Security & Hardening Audit Report — `infra/docker-compose.yml`

- **Agent:** `selfhost-devops-engineer`
- **Auditor Tool:** `skills/docker-compose-config-auditor/scripts/compose_audit.py` (24/24 self-tests passed)
- **Target Host:** Family Mini PC / Proxmox homelab behind Cloudflare Tunnel
- **Date:** 2026-12-26

---

## 1. Kết quả Trước vs. Sau Hardening (`compose_audit.py`)

| Chỉ số | Trước Hardening (Baseline) | Sau Hardening | Trạng thái |
| :--- | :---: | :---: | :--- |
| **Services** | 5 | 5 | Giữ nguyên kiến trúc |
| **High findings** | 0 | **0** | Đạt |
| **Medium findings** | 2 (`C01` x2) | **0** | Đã xử lý triệt để |
| **Low findings** | 11 (`C08` x4, `C11` x5, `C13` x2) | **0** | Đã xử lý triệt để |
| **Verdict** | `fix soon: medium findings` | **`ok`** | Sẵn sàng triển khai Mini PC |

---

## 2. Chi tiết các hạng mục đã xử lý

### A. Xử lý 13 phát hiện từ `compose_audit.py`
1. **`C01` (Medium — Unpinned Images, 2 lỗi + chủ động pin thêm `umami`):**
   - Thay `:latest` trên `pocketbase`, `cloudflared` và `:postgresql-latest` trên `umami` bằng biến tag cố định trong `infra/env.example` (`POCKETBASE_TAG`, `MEALIE_TAG`, `UMAMI_TAG`, `CLOUDFLARED_TAG`) để nâng cấp có kiểm soát và không tự nhảy major version khi kéo ảnh mới.
2. **`C08` (Low — Missing Memory Limits, 4 lỗi):**
   - Đặt `deploy.resources.limits.memory` phù hợp Mini PC cho toàn bộ 5 service: `pocketbase` (`256M`), `mealie` (`1000M`), `umami` (`512M`), `umami-db` (`512M`, kèm tune `shared_buffers=128MB`, `max_connections=50`), `cloudflared` (`128M`). Tổng trần RAM ~2.4 GB, tránh OOM killer diệt nhầm database.
3. **`C11` (Low — Fixed `container_name`, 5 lỗi):**
   - Gỡ `container_name` khỏi cả 5 service để dùng DNS service name chuẩn của Docker Compose (`pocketbase`, `mealie`, `umami`, `umami-db`, `cloudflared`) và cập nhật lại bảng định tuyến trong `infra/README.md`.
4. **`C13` (Low — Missing Healthchecks, 2 lỗi):**
   - Bổ sung `healthcheck` (kèm `start_period`) cho `mealie` (`/api/app/about`) và `umami` (`/api/heartbeat`), đồng thời bổ sung `start_period` cho `pocketbase` và `umami-db`.

### B. Hardening bổ sung chuyên sâu cho Mini PC / Proxmox
5. **Chặn Docker bypass tường lửa host (`ufw`):** Đổi toàn bộ port publish từ `0.0.0.0` sang loopback `127.0.0.1` (`127.0.0.1:8090:8090`, `127.0.0.1:9925:9000`, `127.0.0.1:3001:3000`).
6. **Cô lập mạng Database (Defense-in-Depth):** Tách `umami-db` sang mạng `umami-internal` (`internal: true`) không có internet ra ngoài; chỉ `umami` tham gia cả hai mạng `hytano-net` và `umami-internal`.
7. **Hạn chế đặc quyền Linux:** Bật `security_opt: ["no-new-privileges:true"]` cho toàn bộ 5 service; riêng `cloudflared` bật thêm `read_only: true` và `cap_drop: ["ALL"]`.
8. **Chống đầy ổ cứng SSD Mini PC:** Bật log rotation `json-file` (`max-size: "10m"`, `max-file: "3"`) và `stop_grace_period` cho `pocketbase`/`umami-db` để đóng SQLite/Postgres sạch sẽ khi khởi động lại máy.
