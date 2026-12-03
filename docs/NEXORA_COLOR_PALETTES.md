# NEXORA Design System — Bảng Màu Chính Thức (Dark & Light Mode · CẬP NHẬT #80)

Tài liệu tổng hợp toàn bộ hệ thống biến màu CSS (`src/index.css`), màu nhấn tương tác, màu trạng thái nghiệp vụ tuyển sinh và bảng màu chuẩn hóa Light/Dark Mode đạt chuẩn tương phản **WCAG AA (>= 4.5:1)** của nền tảng **NX NEXORA**.

---

## 1. Bảng màu Chế độ Tối (Dark Mode — `html.dark` / `:root`)
Chủ đề **Obsidian Blue & High Tech** kết hợp điểm nhấn **Royal Blue** và **Pier Gorelli Neon Lime**.

| CSS Token | Mã Màu (Hex / RGBA) | Vai trò sử dụng | Độ tương phản tham chiếu |
|---|---|---|---|
| `--bg-primary` | `#07080B` | Nền chính toàn trang (Đen Obsidian sâu) | — |
| `--bg-secondary` | `#0F1017` | Nền lớp thứ cấp / vùng nội dung | — |
| `--bg-elevated` | `#161722` | Nền hộp nâng cao / panel phụ | — |
| `--card-surface` | `#16161D` | Bề mặt thẻ thông tin trường / tổ hợp | — |
| `--card-inner-box` | `#0E0E14` | Hộp lồng bên trong thẻ (ô điểm, breakdown) | — |
| `--dot-grid-bg` | `#0B0B0E` | Nền blueprint lưới điểm | — |
| `--dot-grid-dots` | `rgba(255, 255, 255, 0.08)` | Điểm lưới kỹ thuật nền | — |
| `--header-bg` | `rgba(11, 11, 14, 0.90)` | Nền thanh Header cố định | — |
| `--dock-bg` | `rgba(11, 11, 14, 0.92)` | Nền thanh công cụ / dock | — |
| `--glass-bg` | `rgba(22, 22, 29, 0.85)` | Kính mờ hộp thoại / Drawer | — |
| `--glass-elevated` | `rgba(31, 31, 40, 0.92)` | Kính mờ lớp phủ cao hơn | — |
| `--text-primary` | `#F3F4F6` | Chữ chính trên nền tối | **17.5:1** trên `#07080B` (AAA) |
| `--text-secondary` | `#8E929F` | Chữ phụ, nhãn metadata, chú thích | **6.2:1** trên `#07080B` (AA+) |
| `--accent-primary` | `#2563EB` | Nút CTA chính (Royal Blue), tab đang chọn | **5.1:1** với `#FFFFFF` (AA) |
| `--accent-primary-text` | `#FFFFFF` | Chữ trắng trên nút `--accent-primary` | **5.1:1** |
| `--accent-secondary` | `#3B82F6` | Trạng thái hover / viền nhấn xanh | — |
| `--accent-cyan` | `#60A5FA` | Mã trường, số đếm nổi bật, liên kết kỹ thuật | **7.8:1** trên `#0E0E14` (AAA) |
| `--accent` | `#C6F135` | Neon Lime nhấn mạnh điểm chuẩn / kết quả chính | **14.2:1** trên `#0C0D0E` (AAA) |
| `--selection-bg` | `#C6F135` | Nền khi bôi đen văn bản | — |
| `--selection-text` | `#0C0D0E` | Chữ khi bôi đen văn bản | **15.8:1** |
| `--accent-tag-bg` | `rgba(37, 99, 235, 0.16)` | Nền pill / tag công thức & phương thức | — |
| `--accent-tag-text` | `#60A5FA` | Chữ trong pill xanh dương | **6.4:1** |
| `--border-color` | `#262630` | Viền mảnh 1px chuẩn | — |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Viền phân cách mềm | — |
| `--glow-primary` | `rgba(37, 99, 235, 0.22)` | Quầng sáng xanh dương | — |
| `--glow-secondary` | `rgba(59, 130, 246, 0.16)` | Quầng sáng phụ | — |
| `--accent-glow` | `rgba(198, 241, 53, 0.25)` | Quầng sáng Neon Lime | — |

---

## 2. Bảng màu Chế độ Sáng (Light Mode — `html.light`)
Chủ đề **Warm Cream & Espresso Ink** (kem ấm kết hợp nâu đất tương phản cao, chống chói trắng gắt).

| CSS Token | Mã Màu (Hex / RGBA) | Vai trò sử dụng | Độ tương phản tham chiếu |
|---|---|---|---|
| `--bg-primary` | `#F6EFE2` | Nền chính kem ấm toàn trang | — |
| `--bg-secondary` | `#FDFBF7` | Nền thẻ nâng cao / form nhập / select dropdown | — |
| `--bg-elevated` | `#EFE5D4` | Nền sidebar, pill phụ, khối nhấn nhẹ | — |
| `--card-surface` | `#FDFBF7` | Bề mặt thẻ thông tin chính | — |
| `--card-inner-box` | `#F2E9DA` | Hộp lồng bên trong thẻ | — |
| `--dot-grid-bg` | `#F6EFE2` | Nền blueprint lưới điểm sáng | — |
| `--dot-grid-dots` | `rgba(93, 76, 62, 0.11)` | Điểm lưới mảnh màu nâu đất | — |
| `--header-bg` | `rgba(253, 251, 247, 0.96)` | Nền thanh Header cố định | — |
| `--dock-bg` | `rgba(253, 251, 247, 0.96)` | Nền thanh dock | — |
| `--glass-bg` | `rgba(253, 251, 247, 0.94)` | Nền kính mờ sáng | — |
| `--glass-elevated` | `rgba(246, 239, 226, 0.96)` | Nền kính mờ phụ | — |
| `--text-primary` | `#2B2118` | Chữ chính Espresso Ink đậm | **14.1:1** trên `#FDFBF7` (AAA) |
| `--text-secondary` | `#5D4C3E` | Chữ phụ, nhãn trường, mô tả | **7.2:1** trên `#FDFBF7` (AAA) |
| `--accent-primary` | `#8C5220` | Nút nhấn / huy hiệu nâu đồng ấm | **5.9:1** với `#FFFFFF` (AA+) |
| `--accent-primary-text` | `#FFFFFF` | Chữ trắng trên nền `--accent-primary` | **5.9:1** |
| `--accent-secondary` | `#6F3F16` | Nâu đậm khi hover / trạng thái active | **8.4:1** với `#FFFFFF` (AAA) |
| `--accent-cyan` | `#7C4A21` | Chữ kỹ thuật / thông số nổi bật | **7.1:1** trên `#FDFBF7` |
| `--accent-tag-bg` | `rgba(140, 82, 32, 0.12)` | Nền pill nhấn nhẹ | — |
| `--accent-tag-text` | `#734014` | Chữ trên pill nâu nhẹ | **7.6:1** |
| `--border-color` | `#D8C8B0` | Viền be ấm 1px | — |
| `--border-subtle` | `rgba(93, 76, 62, 0.14)` | Viền phân cách mềm | — |

### Màu chữ & nền ngữ nghĩa trong `html.light` (Semantic Contrast Overrides)

| Nhóm ngữ nghĩa | Nền sáng (`bg-*`) | Chữ tương phản (`text-*`) | Viền (`border-*`) | Tỉ lệ tương phản |
|---|---|---|---|---|
| **Blue / Thông tin (`blue-950/300`)** | `#EFE5D4` | `#7A4315` | `#CBB69A` | **~7.1:1** (AA+) |
| **Cyan / Sky (`cyan-950/300`, `sky-*`)** | `#ECF6F5` / `#EBF4FA` | `#0E666B` / `#0C4A6E` | `#9ED0D3` / `#9BC4DF` | **~6.4:1 – 9.2:1** (AA+) |
| **Emerald / An toàn (`emerald-950/300`)** | `#EDF6EF` | `#166534` | `#A6D4B6` | **~6.6:1** (AA+) |
| **Amber / Cảnh báo (`amber-950/300`)** | `#FBF1DF` | `#854D0E` | `#DFC08E` | **~6.1:1** (AA+) |
| **Rose / Lỗi biên (`rose-950/300`)** | `#FBECEF` | `#9F1239` | `#E3AFB9` | **~7.1:1** (AA+) |
| **Indigo / Purple (`indigo-950/300`)** | `#F3EFFA` | `#5B21B6` | `#CBC0E6` | **~8.1:1** (AAA) |
| **Sidebar Shelf Active** | `#E2D0B6` | `#6F3F16` | `#C7AD8B` | **~6.3:1** (AA+) |

---

## 3. Màu Trạng Thái Nghiệp Vụ & Tương Tác Chung
- **Nút hành động AI chính (`Tham vấn AI`):** Nền `#2563EB` (hover `#1D4ED8`), chữ `#FFFFFF`.
- **Huy hiệu tổ hợp trên `#/thi-truong` (Đạt chuẩn WCAG AA cả 2 chế độ):** Dark `#162033` + chữ `#BFDBFE` (`blue-200`, ~9.4:1); Light `#FDFBF7` + chữ `#7A4315` (~7.6:1).
- **Lưới địa hình `ContourTerrainCanvas`:** Dark `#818CF8` (tọa độ marker), Light `#8C5220`.
- **Chống nháy khung hình khi đổi theme (`index.html` + `.theme-switching`):** Khởi tạo class `dark`/`light` đồng bộ trước first-paint và khóa CSS transition trong 2 `requestAnimationFrame` khi chuyển đổi theme.
