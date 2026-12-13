# Tài liệu dự án OCOP Client

Thư mục này lưu trữ toàn bộ tài liệu kỹ thuật và hướng dẫn phát triển cho dự án **`ocop-client`** (ứng dụng web thương mại điện tử OCOP xây dựng bằng React + TypeScript + Vite).

## Mục lục tài liệu

| Tài liệu | Nội dung chính |
| :--- | :--- |
| [Mô tả hệ thống (`MoTaHeThong.docx`)](./MoTaHeThong.docx) | Đặc tả nghiệp vụ đầy đủ: mô hình B2B OCOP, 3 vai trò (Buyer, HTX, Admin), FIFO/FEFO, tách đơn, xe lạnh, Escrow 48h, ODR, Marketing & Dashboard. |
| [Đặc tả REST API (`openapi.yaml`)](./openapi.yaml) | Đặc tả OpenAPI 3.0.3 (48 endpoints, 9 nhóm nghiệp vụ, cơ chế JWT + Refresh Token HttpOnly cookie). |
| [Hướng dẫn khởi chạy (`getting-started.md`)](./getting-started.md) | Yêu cầu môi trường, cài đặt, các lệnh `npm run`, cách thêm UI component với `shadcn`. |
| [Kiến trúc thư mục (`architecture.md`)](./architecture.md) | Mô hình Feature-Based Architecture, vai trò từng thư mục, quy tắc import giữa các tầng và cách mở rộng feature theo 9 nhóm API. |
| [Công cụ & Thư viện (`tech-stack.md`)](./tech-stack.md) | Chi tiết toàn bộ thư viện Frontend đã cài đặt (React 19, Vite 8, TypeScript, Tailwind v4, shadcn + Base UI, Redux Toolkit, React Router 8, Axios, Oxlint) và các thư viện dự kiến bổ sung. |
| [Hệ thống màu sắc (`design-system.md`)](./design-system.md) | Bảng màu chủ đạo Xanh Lục OCOP + Vàng Lúa Chín (OKLCH, Light/Dark mode) và quy tắc dùng semantic tokens xuyên suốt dự án. |
| [Quy ước phát triển (`conventions.md`)](./conventions.md) | Quy ước đặt tên, cấu trúc feature, quy tắc TypeScript/Oxlint và styling. |

## Tổng quan nhanh

- **Tên package:** `ocop-client` (Frontend SPA tách biệt, gọi Backend REST API tại `http://localhost:3000/api/v1`)
- **Mô hình:** Sàn TMĐT B2B Đặc sản vùng miền & OCOP — 3 Portal (`BUYER`, `HTX`, `ADMIN`)
- **Kiến trúc Frontend:** Feature-Based Architecture
- **Core Stack:** React 19, TypeScript 7, Vite 8
- **UI Stack:** Tailwind CSS v4, shadcn (`base-nova`), Base UI (`@base-ui/react`), Lucide Icons, Geist Variable font
- **State & Routing & API:** Redux Toolkit (`react-redux`), React Router 8, Axios
- **Linter:** Oxlint

