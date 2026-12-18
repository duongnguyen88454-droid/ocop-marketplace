# Kiến trúc thư mục (Architecture)

Dự án `ocop-client` sử dụng mô hình **Feature-Based Architecture** (kiến trúc hướng tính năng), giúp gom mã nguồn theo từng miền nghiệp vụ (domain) thay vì gom rời rạc theo loại file. Cách tổ chức này giúp dự án dễ mở rộng, dễ chia việc theo nhóm và hạn chế phụ thuộc chéo.

---

## 1. Cấu trúc tổng thể

```text
ocop-client/
├── docs/                     # Tài liệu kỹ thuật của dự án
├── public/                   # Tài nguyên tĩnh phục vụ trực tiếp ở root URL
├── src/
│   ├── app/                  # Tầng lõi khởi tạo ứng dụng
│   │   ├── providers/        # Các Provider toàn cục (Redux, Theme, Toast...)
│   │   ├── routes/           # Định nghĩa route & route guards (React Router)
│   │   └── store/            # Cấu hình Redux Toolkit store & typed hooks
│   ├── features/             # Các module nghiệp vụ chính
│   │   ├── auth/             # Đăng nhập, đăng ký, phiên người dùng, phân quyền
│   │   ├── cart/             # Giỏ hàng
│   │   ├── orders/           # Đặt hàng, thanh toán, lịch sử đơn hàng
│   │   ├── producers/        # Chủ thể OCOP / nhà sản xuất
│   │   └── products/         # Danh mục & chi tiết sản phẩm OCOP
│   ├── pages/                # Các trang dùng chung / tổng hợp nhiều feature (HomePage, NotFoundPage, Dashboard...)
│   ├── layouts/              # Khung bố cục định tuyến (<Outlet />) tách theo từng khu vực
│   │   ├── main/             # Storefront: MainLayout, Navbar, SubNavbar, Footer
│   │   ├── auth/             # Auth: AuthLayout, AuthBannerPanel, AuthMobileHeader
│   │   ├── htx/              # (Dự kiến) Layout HTX Portal
│   │   └── admin/            # (Dự kiến) Layout Admin Portal
│   ├── components/
│   │   └── ui/               # Component UI cơ bản từ shadcn/ui (Button, Input, Card...)
│   ├── hooks/                # Custom React hooks dùng chung toàn ứng dụng
│   ├── lib/                  # Cấu hình thư viện bên thứ ba (axios instance, cn...)
│   ├── config/               # Biến môi trường, hằng số cấu hình ứng dụng
│   ├── styles/               # Stylesheet bổ sung dùng chung
│   ├── types/                # TypeScript types/interfaces dùng chung
│   ├── utils/                # Hàm tiện ích thuần (format giá tiền, ngày tháng...)
│   ├── assets/               # Hình ảnh, SVG được bundler xử lý
│   ├── index.css             # Entry CSS (Tailwind v4 + design tokens + font)
│   ├── App.tsx               # Root component
│   └── main.tsx              # Entry point mount React vào DOM
├── components.json           # Cấu hình shadcn/ui
├── vite.config.ts            # Cấu hình Vite & alias `@`
├── .oxlintrc.json            # Cấu hình linter Oxlint
└── tsconfig*.json            # Cấu hình TypeScript
```

---

## 2. Cấu trúc bên trong mỗi Feature

Mỗi thư mục trong `src/features/<feature-name>/` tuân theo cùng một cấu trúc chuẩn:

```text
src/features/products/
├── api/          # Hàm gọi API (Axios / RTK Query endpoints) cho feature
├── components/   # Component UI đặc thù của feature (ProductCard, ProductFilter...)
├── hooks/        # Custom hooks của feature (useProducts, useProductDetail...)
├── pages/        # Các trang dùng riêng thuộc về feature này (export qua index.ts)
├── types/        # Kiểu dữ liệu TypeScript riêng của feature
└── index.ts      # Public API (barrel file) — điểm export duy nhất ra bên ngoài
```

> Có thể bổ sung thêm `slice.ts` hoặc `store/` bên trong feature nếu feature có Redux slice riêng.

---

## 3. Quy tắc phụ thuộc (Dependency Rules)

Để tránh vòng lặp phụ thuộc (circular dependency) và giữ mã nguồn sạch, tuân thủ luồng phụ thuộc một chiều sau:

```text
src/app  ──▶  src/pages  ──▶  src/features  ──▶  src/components, src/hooks, src/lib, src/utils, src/types
```

1. **Không import sâu vào nội bộ feature khác:**
   - Nên dùng: `import { ProductCard } from '@/features/products'`
   - Tránh dùng: `import { ProductCard } from '@/features/products/components/ProductCard'`
2. **Hạn chế feature gọi chéo feature:**
   - Nếu cần phối hợp nhiều feature (ví dụ: trang chi tiết sản phẩm có nút thêm vào giỏ hàng), hãy ghép chúng ở tầng `src/pages/` hoặc thông qua Public API (`index.ts`).
3. **Tầng dùng chung không import từ `features/`, `pages/`, `app/`:**
   - `components/ui`, `hooks`, `lib`, `utils`, `types` phải độc lập với nghiệp vụ cụ thể.

---

## 4. Ánh xạ 9 nhóm API (`openapi.yaml`) vào `src/features/`

Hiện tại dự án đã khởi tạo sẵn 5 feature cốt lõi (`auth`, `cart`, `orders`, `producers`, `products`). Khi triển khai đầy đủ 48 endpoints theo [openapi.yaml](./openapi.yaml) cho 3 vai trò (`BUYER`, `HTX`, `ADMIN`), có thể mở rộng thêm các feature tương ứng:

| Nhóm API trong `openapi.yaml` | Feature tương ứng trong `src/features/` |
| :--- | :--- |
| Auth (đăng ký Buyer/HTX, login, refresh, me) | `auth/` *(đã có)* |
| Hồ sơ HTX & OCOP (duyệt HTX, chứng nhận OCOP) | `producers/` *(đã có)* |
| Sản phẩm (tìm kiếm, chi tiết, đăng sản phẩm, bậc giá sỉ) | `products/` *(đã có)* |
| Kho & truy xuất (lô hàng FIFO/FEFO, `/trace/:batchCode`) | `batches/` hoặc gộp trong `products/` *(mở rộng)* |
| Giỏ hàng & đơn hàng (preview checkout, MasterOrder, SubOrder, waybill, reviews) | `cart/`, `orders/` *(đã có)* |
| Thanh toán & Escrow (VNPay, ví HTX, biến động ví) | `wallet/` *(mở rộng)* |
| Khiếu nại (ODR) | `disputes/` *(mở rộng)* |
| Vận chuyển (cấu hình tuyến xe lạnh `ShippingRoute`) | `shipping/` *(mở rộng)* |
| Marketing & thống kê (stories, collections, email, ECharts analytics) | `marketing/`, `analytics/` *(mở rộng)* |

