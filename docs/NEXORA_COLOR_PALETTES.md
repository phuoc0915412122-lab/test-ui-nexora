# NEXORA Design System — Hệ Token Xanh – Trắng Cổng Đại Học Việt Nam (Build #87)

Hệ thống giao diện mới xây dựng từ đầu theo chuẩn mực các cổng thông tin đại học chính quy Việt Nam (`ctu.edu.vn`, `hust.edu.vn`, `hcmut.edu.vn`, `ctump.edu.vn`, `ftu.edu.vn`): **Chữ trắng trên nền xanh** và **Chữ đen/than trên nền trắng**.

---

## 1. Kiến trúc Token 3 Tầng (`src/index.css`)

| Tầng | CSS Variable | Giá trị mặc định | Vai trò & Độ tương phản |
|---|---|---|---|
| **Primitive** | `--nx-blue-900` | `#003B7A` | Nền thanh tiện ích trên cùng (Topbar) & Footer 4 cột |
| **Primitive** | `--nx-blue-800` | `#004A99` | Xanh dương chính thống (Tiêu đề mục, Hero Banner, Hover nút) |
| **Primitive** | `--nx-blue-700` | `#0B66B2` | Xanh hành động chính (Nút CTA, tiêu đề bảng, vạch đứng tiêu đề) |
| **Primitive** | `--nx-blue-150` | `#D8EBFC` | Hàng tiêu đề cột bảng dữ liệu (`thead th`) |
| **Primitive** | `--nx-blue-50` | `#EFF6FF` | Dải băng truy cập nhanh & hover dòng bảng |
| **Semantic** | `--nx-surface-page` | `#FFFFFF` | Nền trang chính thuần trắng |
| **Semantic** | `--nx-surface-alt` | `#F8FAFC` | Nền xen kẽ bảng dữ liệu & khối phụ |
| **Semantic** | `--nx-ink-primary` | `#0F172A` | Chữ chính trên nền trắng (**17.7:1** AAA) |
| **Semantic** | `--nx-ink-secondary` | `#475569` | Chữ phụ, mô tả, metadata (**7.5:1** AAA) |
| **Semantic** | `--nx-ink-on-blue` | `#FFFFFF` | Chữ trắng trên `#003B7A` (**10.7:1** AAA), `#004A99` (**8.5:1** AAA), `#0B66B2` (**5.7:1** AA+) |
| **Semantic** | `--nx-border-hairline` | `#D8DDE2` | Đường viền mảnh 1px sắc nét |

---

## 2. Màu Trạng Thái Nghiệp Vụ (WCAG AA >= 4.5:1)

| Trạng thái | Nền | Chữ | Viền | Mục đích |
|---|---|---|---|---|
| **An toàn / Đạt chuẩn / NĐ 116** | `#DCFCE7` | `#166534` | `#86EFAC` | Đạt ngưỡng sàn, miễn học phí Sư phạm, đang mở |
| **Vừa sức / Thông tin** | `#EFF6FF` | `#004A99` | `#93C5FD` | Tổ hợp, phương thức, mốc sắp tới |
| **Lưu ý / Ngưỡng cảnh báo** | `#FEF3C7` | `#92400E` | `#FCD34D` | Giảm trừ ưu tiên TT 06, cần bổ sung hồ sơ |
| **Chặn ngưỡng sàn TT 06/2026** | `#FEE2E2` | `#991B1B` | `#FCA5A5` | Tổng < 15,0/30,0 hoặc có môn `<= 1,0` điểm liệt |

---

## 3. Quy chuẩn Thành phần & Bố cục

- **Header 2 tầng ngang (bỏ hoàn toàn sidebar trái):** Tầng 1 `#003B7A` chữ trắng + Tầng 2 `#FFFFFF` chữ đen có thanh tìm kiếm nhanh `Ctrl+K` và dropdown `Công cụ & Tra cứu`.
- **ZERO `!important` vá đè**, **ZERO dark-mode CSS**, **ZERO `backdrop-blur`**, **ZERO `dangerouslySetInnerHTML`**.
- **Bảng dữ liệu cổng đại học:** Thanh tiêu đề xanh `#0B66B2` chữ trắng + cột `#D8EBFC` chữ đen đậm + dòng xen kẽ `#FFFFFF` / `#F8FAFC` + `tabular-nums`.
