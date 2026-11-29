# DESIGN.md — NEXORA Design System & Anti-AI-Slop Rules

> Thiết lập theo chuẩn `impeccable` + `DeSlop` + `ui-craft` + `Laith0003/ux-skill`.

## 1. Art Direction: Obsidian Precision Tool
- **Phong cách chủ đạo:** Công cụ phân tích & quyết định hướng nghiệp chính xác (Precision Career & Admissions Instrument), lấy cảm hứng từ Linear, Raycast và tài liệu quy hoạch kỹ thuật nền tối.
- **Nền tối mặc định (`dark`):**
  - Canvas chính: `#07080B` + `.blueprint-fixed-backdrop` + `<ContourTerrainCanvas />`
  - Bề mặt panel chính: `#0C1017` (`border: 1px solid #1B2230`)
  - Bề mặt tương tác / nâng cấp: `#111722` (hover `#161E2E`, active border `#3B82F6`)
  - Văn bản chính: `#F3F4F6` | Văn bản phụ: `#9CA3AF` | Văn bản mờ: `#6B7280`
- **Màu nhấn (Accent Rationing):**
  - **1 màu nhấn chính duy nhất:** Royal Blue (`#2563EB` / `#3B82F6`) cho trạng thái đang chọn, nút hành động chính (Primary CTA) và focus ring.
  - **Màu ngữ nghĩa có điều kiện:** Emerald (`#10B981`) chỉ dùng cho trạng thái đã xác thực / đạt ngưỡng an toàn; Amber (`#F59E0B`) chỉ dùng cho lưu ý / điểm biên; Rose (`#F43F5E`) chỉ dùng cho cảnh báo rủi ro thực sự.
  - **Cấm:** đặt 4–5 màu pill cạnh tranh trên cùng một thẻ ngành/trường.

## 2. Typography & Numerals
- **Font hiển thị & nội dung:** `Be Vietnam Pro` (`font-sans`), dấu tiếng Việt sắc nét, không dùng serif trang trí hay font chữ mảnh khó đọc.
- **Font kỹ thuật (`font-mono`):** `JetBrains Mono` kết hợp bắt buộc `font-variant-numeric: tabular-nums` — **chỉ dùng** cho mã ngành (`7480201`), mã tổ hợp (`A00`), mã trường (`BKA`), điểm số (`25.50đ`), và học phí (`32 tr/năm`).

## 3. Anti-AI-Slop Ban List (Quy tắc cấm tuyệt đối)
1. **Không dùng Emoji làm Icon UI:** Tuyệt đối cấm dùng `📋`, `⚡`, `⚖️`, `🎯`, `📊`, `✨`, `💡`, `📚`, `🎨`, `🌏`, `★`, `⚠️` làm icon trong nút, tiêu đề, thẻ lựa chọn hay danh sách. Luôn dùng `lucide-react` SVG icon nhất quán (`strokeWidth={1.75}`).
2. **Không dùng ô vuông icon màu pastel (`icon-in-tinted-box`):** Không bọc icon trong hộp `w-12 h-12 rounded-2xl bg-blue-100`. Icon đặt thẳng hàng trên tiêu đề hoặc cạnh nhãn.
3. **Không dùng Eyebrow / Kicker Pill lặp lại phía trên mỗi tiêu đề:** Thanh tiến trình trên cùng đã hiển thị `Bước X / 4`, không lặp lại pill `"Bước 1 / 4 · ..."` phía trên `<h2>`.
4. **Không căn giữa kiểu Landing Page trong giao diện tác nghiệp (`Operate` mode):** Tiêu đề, mô tả bước và thẻ lựa chọn căn trái, mạch lạc, không dùng khẩu hiệu quảng cáo rỗng.
5. **Không lồng Card-trong-Card và không dùng hộp vuông `min-h-[240px]` chỉ để chứa 1 nút bấm:** Phẳng hóa phân cấp bằng viền `1px solid #1B2230`, bo góc đồng nhất `rounded-xl` (`12px`), ưu tiên bố cục gọn để dữ liệu (danh sách ngành, điểm chuẩn, 3 việc cần làm) lộ diện sớm nhất.
