# Design System & Color Palette: Sàn TMĐT OCOP & Đặc Sản 3 Miền (Hồn Việt Truyền Thống)

Hệ thống màu sắc của `ocop-client` tuân theo tỷ lệ thị giác **60–30–10** và được khai báo tập trung trong `src/index.css` dưới dạng Tailwind v4 semantic tokens.

---

## 1. Bảng màu chính (60–30–10 Visual Hierarchy)

| Vai trò | Tên màu | Mã Hex | Token Tailwind | Mục đích sử dụng |
| :--- | :--- | :--- | :--- | :--- |
| **Background Main (60%)** | Rice Cream | `#FAF8F5` | `bg-background` | Nền trang chính ấm sạch, tôn ảnh sản phẩm đặc sản. |
| **Surface** | Pure White | `#FFFFFF` | `bg-card`, `bg-popover` | Thẻ sản phẩm, modal, dropdown, thanh tìm kiếm, form. |
| **Primary (30%)** | Forest Green | `#1B5E20` | `bg-primary`, `text-primary` | Navbar, active tabs, huy hiệu chứng nhận OCOP, icon chính, footer. |
| **Secondary / Primary Hover** | Leaf Green | `#2E7D32` | `bg-primary-hover`, `border-primary-hover` | Trạng thái hover cho phần tử primary, nút phụ, viền danh mục. |
| **Primary Light** | Mint Tint | `#E8F5E9` | `bg-primary-light`, `bg-secondary` | Nền dịu cho bộ lọc đang chọn, highlight nhẹ, badge đã xác thực. |
| **Accent / CTA (10%)** | Terracotta Orange | `#E65100` | `bg-cta`, `text-cta` | Nút CTA chính ("Mua ngay", "Thêm vào giỏ hàng"), giá sản phẩm. |
| **Accent Hover** | Deep Rust | `#BF360C` | `hover:bg-cta-hover` | Trạng thái hover cho các nút CTA. |
| **Highlight** | Turmeric Amber | `#F57C00` | `bg-highlight`, `text-highlight` | Tag Flash sale, badge giảm giá, sao đánh giá / sao OCOP. |
| **Text Main** | Charcoal Slate | `#1F2937` | `text-foreground` | Tiêu đề, tên sản phẩm, nội dung văn bản chính. |
| **Text Muted** | Cool Gray | `#6B7280` | `text-muted-foreground` | Phụ đề, nhãn xuất xứ, thời gian, placeholder. |

---

## 2. Regional Tag Colors (Badge Đặc sản 3 miền)

| Vùng miền | Màu chữ (Text) | Màu nền (Background) | Token Tailwind |
| :--- | :--- | :--- | :--- |
| **Miền Bắc** *(Crimson Red)* | `#BE123C` | `#FFE4E6` | `text-region-north bg-region-north-bg` |
| **Miền Trung** *(Amber Gold)* | `#B45309` | `#FEF3C7` | `text-region-central bg-region-central-bg` |
| **Miền Nam** *(River Blue)* | `#0284C7` | `#E0F2FE` | `text-region-south bg-region-south-bg` |

---

## 3. Quy tắc áp dụng xuyên suốt dự án

1. **Dùng đúng semantic tokens:** không hardcode mã hex trong component TSX; sử dụng `bg-primary`, `bg-cta`, `hover:bg-cta-hover`, `bg-primary-light`, `text-highlight`, `text-region-north bg-region-north-bg`…
2. **Giữ đúng phân cấp 60–30–10:** 60% nền Rice Cream & Surface trắng, 30% xanh Forest Green / Leaf Green / Mint Tint cho cấu trúc điều hướng & nhận diện OCOP, 10% Terracotta Orange / Turmeric Amber cho nút chuyển đổi (CTA) và giá bán.
3. **Font & Bo góc:** `Geist Variable`, bo góc chuẩn theo `--radius` (`0.625rem`).
