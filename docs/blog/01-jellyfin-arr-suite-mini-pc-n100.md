---
title: "Từ bỏ cảnh đóng tiền 4 gói xem phim mỗi tháng — Nhà mình tự dựng rạp phim tại gia trên Mini PC N100 với Jellyfin & *Arr Suite"
slug: "jellyfin-arr-suite-rap-phim-tai-gia-mini-pc-n100"
category: "Self-Host / Proxmox"
date: "2026-12-28"
author: "Thế Anh (HYTANO)"
reading_time: "5 phút"
related_short_slug: "minipc-n100"
---

# Từ bỏ cảnh đóng tiền 4 gói xem phim mỗi tháng — Nhà mình tự dựng "rạp phim tại gia" trên Mini PC N100 với Jellyfin & *Arr Suite

Chuyển về nhà mới được mấy tháng, ngồi cộng lại sao kê mấy khoản đăng ký hàng tháng mà hai vợ chồng giật mình: gói xem phim A để vợ xem show giải trí, gói B để xem phim bộ mới, thêm gói C chỉ vì có vài bộ phim lẻ chiếu rạp, rồi tiền thuê iCloud lưu ảnh. Mỗi chỗ loanh quanh trăm rưỡi hai trăm nghìn, cộng dồn lại một năm bay đứt cả vài triệu — mà cay nhất là lắm bộ phim Nhật cũ mình thích xem đi xem lại, nay còn trên app, tuần sau đã thấy gỡ mất tăm.

Thế là máu dân IT lại nổi lên. Sẵn con **Mini PC chip N100** đang chạy Proxmox 24/7 trong góc tủ (ăn điện chưa tới 10W, êm ru như không bật), mình quyết định dựng luôn một "Netflix nhà trồng" hoàn toàn bằng mã nguồn mở: **Jellyfin kết hợp bộ *Arr Suite**.

Vợ mình nghe xong hỏi đúng một câu rất thực tế: *"Ông dựng xong thì tôi có cầm điều khiển TV bấm phát xem được luôn không, hay lại phải gõ lệnh đen xì như ông?"*

Câu trả lời là: **Được, thậm chí còn sướng hơn cả app trả phí** — nếu các bác sắp xếp đúng bộ công cụ ngay từ đầu.

## Bộ *Arr Suite là gì? (Giải thích kiểu kể cho vợ nghe)

Nghe cái tên *Arr Suite (Sonarr, Radarr, Prowlarr, Bazarr...) nhiều bác mới chơi homelab hay bị ngợp vì thấy một nùi ứng dụng na ná nhau. Thực ra cứ hình dung đây là **một đội quản gia tự động** chia nhau đúng 4 đầu việc cho thư viện phim và ảnh cá nhân của gia đình:

| Ứng dụng (Mã nguồn mở) | Vai trò trong "rạp phim tại gia" | Trải nghiệm thực tế ở nhà mình |
| :--- | :--- | :--- |
| **Jellyfin** | **Mặt tiền & Màn chiếu** (thay thế Netflix) | Miễn phí 100%, không đòi mua gói Pass như Plex để bật tăng tốc phần cứng (Intel QuickSync). Cài app lên Android TV/Apple TV là xem ngay. |
| **Jellyseerr** | **Cuốn menu gọi món** cho vợ/gia đình | Giao diện cực đẹp. Vợ Yến thích bộ nào chỉ việc mở link trên điện thoại bấm nút *Request*, mọi việc sắp xếp phía sau tự động chạy hết. |
| **Sonarr & Radarr** | **Hai anh thủ kho** (Phim bộ & Phim lẻ) | Tự động gom đúng từng mùa/từng tập, đặt tên thư mục chuẩn chỉnh, tải sẵn ảnh bìa và thông tin diễn viên để Jellyfin hiển thị mượt mà. |
| **Prowlarr** | **Tổng đài kết nối nguồn** | Thay vì phải vào từng app cấu hình đi cấu hình lại, chỉ cần khai báo một lần ở Prowlarr rồi bấm đồng bộ sang cả Sonarr lẫn Radarr. |
| **Bazarr** | **Trợ lý phụ đề** | Tự động quét thư viện và đồng bộ phụ đề tiếng Việt (hoặc phụ đề song ngữ Nhật – Việt cho ai thích luyện nghe qua phim). |

## Bài toán chi phí: Đáng tiền khen, phí tiền chê

Nhiều bác hay hỏi mình: *"Tự dựng thế có rẻ hơn thật không hay lại tốn tiền mua máy?"* Mình tính thẳng bài toán thực tế nhà mình đang chạy:

- **Chi phí đầu tư 1 lần:** Một chiếc Mini PC N100 (~3,2 triệu, bản đã có RAM 16GB/SSD NVMe) + một ổ cứng HDD 4TB chuyên chạy 24/7 gắn thêm cho kho media. Vì con Mini PC này còn gánh luôn Immich lưu ảnh gia đình, Home Assistant và PocketBase cho `hytano.com`, nên tính ra phần chi phí chia cho mảng media gần như "ăn ké" sẵn hạ tầng.
- **Chi phí duy trì mỗi tháng:** Tiền điện chạy 24/7 cả tháng hết khoảng **20.000 – 30.000đ** (rẻ hơn đúng một cốc cà phê). Phần mềm mã nguồn mở miễn phí trọn đời, không quảng cáo, không bị giới hạn số thiết bị đăng nhập chung Wi-Fi gia đình.
- **Điểm trừ nói thẳng:** Tốn khoảng một buổi tối cuối tuần đầu tiên để setup chuẩn chỉnh, và bạn cần tự lo phần ổ cứng lưu trữ nếu thích sưu tầm chất lượng cao 4K HDR. Nếu nhà bạn chỉ thi thoảng xem vài bộ hot đang chiếu trên một nền tảng duy nhất thì cứ thuê gói sẵn cho nhàn, đừng tự bày vẽ.

👉 Đọc tiếp **Bài 2** trong series: [Dựng trọn bộ Jellyfin + *Arr Suite bằng Docker Compose trong 30 phút (và lỗi chí mạng nhân đôi ổ cứng)](./02-docker-compose-jellyfin-arr-hardlink.md).
