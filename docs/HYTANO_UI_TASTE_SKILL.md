# HYTANO UI Taste Skill — Phong Cách "Washi Editorial" (Chống AI Slop)

Dùng tài liệu này làm **System Instruction / Skill** nạp cho mọi AI Coding Agent (Cursor, Claude Code, Codex, Antigravity, Local MCP) trước khi sửa hoặc tạo mới giao diện cho website HYTANO.

---

## 1. Triết lý thẩm mỹ: Washi Editorial (Nhật Tối Giản & Ấn Phẩm In)
- **Cảm hứng thị giác:** Tạp chí giấy Nhật (*Casa BRUTUS*, *POPEYE*, *Kinfolk*, *MUJI Life*).
- **Cảm giác mang lại:** Ấm áp, tinh tế, có gu riêng của một gia đình trẻ hiện đại — vừa có độ tin cậy của dân kỹ thuật IT, vừa có sự gần gũi của gian bếp và đồ gia dụng.

---

## 2. Danh sách CẤM TUYỆT ĐỐI (Anti-AI-Slop Checklist)
Agent **KHÔNG ĐƯỢC PHÉP** tạo ra bất kỳ chi tiết nào sau đây:
1. ❌ Nền trắng tinh `#FFFFFF` chói mắt hoặc đen tuyệt đối `#000000`.
2. ❌ Gradient tím–xanh kiểu SaaS AI (`from-indigo-500 via-purple-500 to-pink-500`).
3. ❌ Hiệu ứng bóng phát sáng neon (`shadow-indigo-500/50`), vòng tròn blur màu loang sau Hero.
4. ❌ Card bo tròn quá đà (`rounded-2xl`, `rounded-3xl`, `rounded-full` cho thẻ sản phẩm).
5. ❌ Nhồi nhét emoji ở đầu mọi tiêu đề hoặc mọi gạch đầu dòng.
6. ❌ Các câu khẩu hiệu sáo rỗng kiểu AI (*"Khám phá thế giới...", "Nâng tầm trải nghiệm...", "Tất cả trong một..."*).

---

## 3. Bộ Token Bắt Buộc (`tailwind.config.ts`)

| Vai trò | Token Tailwind | Mã Hex | Tỷ lệ sử dụng |
| :--- | :--- | :--- | :--- |
| **Nền giấy chính** | `bg-washi-100` | `#F6F2EA` | ~60% diện tích |
| **Nền thẻ sáng** | `bg-washi-50` | `#FBF9F5` | Thẻ nội dung, footer |
| **Viền mảnh in ấn** | `border-washi-300` | `#DFD7C8` | Đường kẻ `1px` thay cho đổ bóng |
| **Chữ tiêu đề** | `text-sumi-900` | `#1D1B18` | Tiêu đề, giá tiền, tên kênh |
| **Chữ thân bài** | `text-sumi-700` | `#423E38` | Đoạn văn dài, giới hạn `max-w-reading` (`68ch`) |
| **Chữ phụ / Meta** | `text-sumi-500` | `#756F65` | Ngày đăng, handle `@...`, chú thích |
| **Điểm nhấn đỏ son** | `text-shuiro` / `bg-shuiro` | `#B83B2A` | Dưới 10% (Con dấu Hanko, số mục `No. 01`, CTA Shopee) |
| **Nhóm Ẩm thực / Bếp** | `text-matcha` / `bg-matcha-soft` | `#4F644A` | Tag ẩm thực, banner Mealie |
| **Nhóm DIY / Tech** | `text-ai` / `bg-ai-soft` | `#2E435A` | Tag kỹ thuật, self-host, phần mềm refer |

---

## 4. Typography & Bố cục
- **Tiêu đề (`font-serif`):** `Newsreader` (weight 400–500, tracking hơi khít `-0.015em`). Không in đậm quá dày (`font-bold` / `font-extrabold`).
- **Nội dung (`font-sans`):** `Be Vietnam Pro` — tối ưu dấu tiếng Việt, thoáng mắt.
- **Thông số / Nhãn (`font-mono`):** `JetBrains Mono` — dùng cho giá bán (`~2.500.000đ`), số thứ tự chuyên mục (`No. 01`), ngày tháng và `@handle`.
- **Nhịp thở (Ma — 間):** Chừa khoảng trắng hào phóng giữa các section (`pt-10 pb-12`), tách nhau bằng đường kẻ ngang mảnh `.editorial-rule` thay vì đóng khung hộp kín mít.
- **Bo góc:** Chỉ dùng `rounded-[2px]` đến `rounded-[4px]` hoặc vuông sắc cạnh (`0px`).

---

## 5. Bộ kiểm duyệt nhanh trước khi hoàn thành mỗi Component
- [ ] Có sử dụng màu từ bảng `washi / sumi / shuiro / matcha / ai` không?
- [ ] Có tránh hoàn toàn gradient lòe loẹt và đổ bóng dày không?
- [ ] Chữ tiếng Việt hiển thị sạch, dấu không bị dính hay lệch dòng?
- [ ] Trên màn hình điện thoại (390px), navbar, lưới thẻ và nút bấm link Shopee có dễ chạm ngón cái không?
