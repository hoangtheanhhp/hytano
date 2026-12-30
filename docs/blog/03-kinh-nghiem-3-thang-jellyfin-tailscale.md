---
title: "Sau 3 tháng dùng rạp phim tự host tại nhà — Đừng đẩy Jellyfin qua Cloudflare Tunnel, cách xem từ xa mượt và mấy món phần cứng đáng nâng cấp"
slug: "kinh-nghiem-3-thang-jellyfin-tailscale-khong-dung-cloudflare-tunnel"
category: "Self-Host / Proxmox"
date: "2026-12-28"
author: "Thế Anh (HYTANO)"
reading_time: "5 phút"
related_short_slug: "minipc-n100"
---

# Sau 3 tháng dùng rạp phim tự host tại nhà — Đừng đẩy Jellyfin qua Cloudflare Tunnel, cách xem từ xa mượt và mấy món phần cứng đáng nâng cấp

Dựng xong hệ thống chạy được là chuyện của buổi tối đầu tiên, còn để nó **chạy ổn định suốt nhiều tháng mà vợ không gọi réo "anh ơi phim bị giật"** mới là bài kiểm tra thật sự. Sau 3 tháng vận hành thực tế tại nhà, đây là 4 kinh nghiệm xương máu mình rút ra để các bác đỡ tốn thời gian dò lỗi.

## 1. Lưu ý sống còn: Đừng cho luồng video Jellyfin đi qua Cloudflare Tunnel

Bình thường các dịch vụ web nhẹ của nhà mình (như PocketBase, Mealie, Umami) mình đều đẩy ra ngoài bằng **Cloudflare Tunnel** vì tiện và không cần mở port router. Nhưng riêng với **Jellyfin**, mình khuyên thẳng các bác **KHÔNG nên stream phim qua Cloudflare Tunnel**.

Lý do rất rõ ràng: điều khoản sử dụng của Cloudflare CDN miễn phí hạn chế việc truyền tải lưu lượng video/media nặng không phải HTML. Nếu bạn kéo phim 4K đều đặn qua Tunnel, nhẹ thì bị bóp băng thông xoay vòng vòng, nặng thì có nguy cơ bị khóa tài khoản Cloudflare — ảnh hưởng lây sang cả tên miền chính.

**Giải pháp an toàn và mượt hơn nhà mình đang áp dụng:**
- **Jellyseerr** (chỉ là giao diện web bấm chọn phim, cực nhẹ) → vẫn có thể mở qua Cloudflare Tunnel kèm lớp khóa **Cloudflare Access Email OTP** để hai vợ chồng đặt lịch phim lúc đang đi làm.
- **Xem phim từ xa trên điện thoại / iPad khi đi công tác hoặc về quê:** Cài **Tailscale** lên Mini PC và lên điện thoại/iPad. Tailscale tạo đường hầm VPN ngang hàng (WireGuard) trực tiếp về nhà, miễn phí tới 100 thiết bị, không đi qua máy chủ trung gian giới hạn băng thông và **không phải mở bất kỳ port nào trên router**. Mở app Jellyfin lên gõ IP Tailscale là xem mượt như đang ngồi phòng khách.

## 2. Chỉnh đúng 2 mục này để TV phòng khách xem êm, Mini PC không nóng

Nhiều bác mới cài Jellyfin lên TV thấy quạt Mini PC hú ầm lên dù chỉ xem phim Full HD. Phần lớn nguyên nhân là do trình phát phải **Transcode** (nén lại video/đốt phụ đề theo thời gian thực).

- **Ưu tiên Direct Play:** Trên app Jellyfin của Android TV / Apple TV, chọn trình phát tích hợp hỗ trợ giải mã trực tiếp định dạng H.265/HEVC và phụ đề `.srt`/`.ass` rời (như **ExoPlayer** hoặc **Infuse/Swiftfin** trên hệ Apple). Khi đạt trạng thái *Direct Play*, con Mini PC N100 gần như chỉ việc đẩy file qua mạng LAN, CPU tụt xuống dưới 3%, mát rượi.
- **Chuẩn hóa phụ đề tiếng Việt:** Luôn ưu tiên đuôi `.srt` mã hóa UTF-8 để hiển thị dấu tiếng Việt sắc nét trên mọi dòng TV mà không ép máy chủ phải burn-in phụ đề vào khung hình.

## 3. Mấy món phần cứng thật sự đáng tiền (và thứ nên né)

- **Nên đầu tư:** Một chiếc **Mini PC dùng chip Intel N100** (có iGPU hỗ trợ QuickSync rất mạnh trong tầm giá) và **ổ cứng HDD dòng NAS/Surveillance** (WD Red Plus, Seagate IronWolf hoặc dòng chạy 24/7). Nếu dùng box ổ cứng gắn ngoài qua cổng USB-C 10Gbps, chọn loại vỏ nhôm có quạt tản nhiệt và cấp nguồn rời để ổ không bị ngắt kết nối giữa chừng.
- **Nên né:** Tận dụng ổ cứng laptop cũ tháo máy đã dùng 5–6 năm để chạy lưu trữ 24/7, hoặc mua mấy loại dock USB rẻ tiền không có nguồn phụ — rất hay bị rớt mount ổ đĩa giữa đêm khiến Docker báo lỗi thư viện trống.

*(Danh sách đúng mã Mini PC N100 và phụ kiện homelab nhà mình đang dùng thực tế đã tổng hợp sẵn kèm link ở mục `/do-dung?nhom=anh-diy-tech` hoặc link rút gọn `/go/minipc-n100` để các bác tiện đối chiếu cấu hình.)*

## Chốt lại cho ai đang phân vân có nên làm không

Nếu bạn là người thích tự mày mò cuối tuần, muốn chủ động toàn bộ thư viện phim gia đình lẫn kho ảnh cá nhân, không còn cảnh bị tăng giá gói thuê bao hay gỡ mất bộ phim yêu thích — thì bộ **Jellyfin + *Arr Suite trên Mini PC** là một trong những dự án self-host "đáng công làm nhất" cho nhà mới. Cảm giác tối thứ Sáu hai vợ chồng ngồi sofa, vợ cầm điều khiển chọn phim trên chính "Netflix nhà mình" chạy êm ru trong góc tủ, nói thật là sướng cái thằng người lắm các bác ạ.
