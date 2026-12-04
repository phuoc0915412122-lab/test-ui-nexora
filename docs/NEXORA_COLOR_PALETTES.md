# NEXORA Design System — Hệ Token 3 Lớp Xanh – Trắng Cổng Đại Học Việt Nam (Build #88)

Hệ thống giao diện cổng thông tin đại học chính quy Việt Nam (tham chiếu cấu trúc biên tập của `ctu.edu.vn`, `hust.edu.vn`, `hcmut.edu.vn`, `ctump.edu.vn`, `ftu.edu.vn`): **Chữ trắng trên nền xanh chính thống** và **Chữ than sắc nét trên nền trắng/băng**.

---

## 1. Kiến trúc Token 3 Lớp Thực thụ (`src/index.css` + `@theme inline` + `ThemeContext.tsx`)

| Lớp | Token / Biến | Giá trị mặc định (`Xanh CTU`) | Vai trò & Quy chuẩn |
|---|---|---|---|
| **Tailwind `@theme inline`** | `--color-brand`, `--color-brand-deep`, `--color-brand-navy` | Ánh xạ `--nx-accent`, `--nx-accent-deep`, `--nx-topbar-bg` | Cho phép lớp utility (`bg-brand`, `text-brand-deep`, `bg-brand-navy`, `bg-surface-tint`, `rounded-panel`) tự đổi theo preset |
| **Tailwind `@theme inline`** | `--radius-panel`, `--radius-control` | `2px` | Bo góc kiến trúc sắc nét, khử hoàn toàn thẻ bo tròn kiểu dashboard đại trà |
| **Semantic** | `--nx-topbar-bg` / `--nx-footer-bg` | `#003B7A` | Thanh tiện ích trên cùng, Hero fallback & Footer 4 cột |
| **Semantic** | `--nx-accent-deep` | `#004A99` | Tiêu đề mục lớn, viền nhấn & liên kết chính |
| **Semantic** | `--nx-accent` | `#0B66B2` | Nút CTA chính, thanh tiêu đề bảng, gạch chân tab |
| **Semantic** | `--nx-surface-strip` | `#EFF6FF` | Dải tiện ích tràn viền & nền hover dòng bảng |
| **Semantic** | `--nx-surface-page` / `--nx-surface-alt` | `#FFFFFF` / `#F8FAFC` | Nền trang chính & hàng xen kẽ bảng dữ liệu |
| **Semantic** | `--nx-ink-primary` / `--nx-ink-secondary` | `#0F172A` / `#475569` | Độ tương phản đạt chuẩn WCAG AAA (`17.7:1` và `7.5:1`) |
| **Semantic** | `--nx-border-hairline` / `--nx-border-strong` | `#D8DDE2` / `#B8C4D0` | Kẻ mảnh `1px` phân tách vùng nội dung thay cho hộp bọc hộp |

---

## 2. Năm Bộ Màu Học Thuật Đồng Bộ (`ThemeContext.tsx`)

| Bộ màu | `--nx-accent` | `--nx-accent-deep` | `--nx-topbar-bg` / Footer | Dải tiện ích |
|---|---|---|---|---|
| **Xanh CTU** (Mặc định) | `#0B66B2` | `#004A99` | `#003B7A` | `#EFF6FF` |
| **Xanh CTUMP** | `#005AAB` | `#004484` | `#00356B` | `#EFF6FF` |
| **Xanh Navy** | `#004A99` | `#003B7A` | `#002B5C` | `#EFF6FF` |
| **Xanh Bách Khoa** | `#0E4DA4` | `#0A397D` | `#072B61` | `#EFF6FF` |
| **Đỏ HUST/FTU** | `#991B1B` | `#7F1D1D` | `#6B1414` | `#FEF2F2` |

---

## 3. Màu Trạng Thái Nghiệp Vụ (WCAG AA >= 4.5:1)

| Trạng thái | Nền | Chữ | Viền | Mục đích |
|---|---|---|---|---|
| **An toàn / Đạt chuẩn / NĐ 116** | `#DCFCE7` | `#166534` | `#86EFAC` | Đạt ngưỡng sàn, miễn học phí Sư phạm, đang mở |
| **Vừa sức / Thông tin** | `#EFF6FF` | `#004A99` | `#93C5FD` | Tổ hợp, phương thức, mốc sắp tới |
| **Lưu ý / Ngưỡng cảnh báo** | `#FEF3C7` | `#92400E` | `#FCD34D` | Giảm trừ ưu tiên TT 06, cần bổ sung hồ sơ |
| **Chặn ngưỡng sàn TT 06/2026** | `#FEE2E2` | `#991B1B` | `#FCA5A5` | Tổng < 15,0/30,0 hoặc có môn `<= 1,0` điểm liệt |

---

## 4. Quy Chuẩn Chống Slop Build #88

- **Hero tràn viền ảnh khuôn viên ĐH Việt Nam thực tế:** 100% chiều ngang sát Header (`0px` khe hở), xóa hoàn toàn icon lặp lại (`CrestGlyph`).
- **Nhịp biên tập `65% / 35%`:** Dải tiện ích tràn viền kẻ dọc `divide-x` + Thanh chỉ số kiểm toán phẳng + Tiêu điểm Tuyển sinh 65% & Bảng Thông báo Ngày/Tháng 35%.
- **ZERO `!important`**, **ZERO dark-mode CSS**, **ZERO `backdrop-blur`**, **ZERO `dangerouslySetInnerHTML`**, **ZERO màu tím/giấy kem lệch hệ**.
