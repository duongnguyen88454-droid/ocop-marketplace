# Công cụ & Thư viện (Tech Stack)

Tài liệu này tổng hợp toàn bộ công cụ, thư viện và cấu hình hiện đang được cài đặt trong dự án `ocop-client` (cập nhật theo `package.json`).

---

## 1. Core Framework & Build Tool

| Gói | Phiên bản | Vai trò |
| :--- | :--- | :--- |
| `react`, `react-dom` | `^19.3.1` | Thư viện xây dựng giao diện (React 19). |
| `typescript` | `~7.0.2` | Kiểm tra kiểu tĩnh. |
| `vite` | `^8.4.0` | Dev server (HMR) và production bundler. |
| `@vitejs/plugin-react` | `^6.3.0` | Plugin React cho Vite (sử dụng Oxc). |

**Cấu hình nổi bật:**
- **Path alias:** `@/*` ánh xạ trực tiếp tới `./src/*`, đã được đồng bộ tại `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json` và `components.json`.
- **TypeScript (`tsconfig.app.json`):**
  - `target: "es2023"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`.
  - Bật các tùy chọn chặt chẽ: `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`.

---

## 2. Routing, State Management & HTTP

| Gói | Phiên bản | Vai trò |
| :--- | :--- | :--- |
| `react-router` | `^8.5.4` | Điều hướng trang cho ứng dụng SPA. |
| `@reduxjs/toolkit` | `^2.16.0` | Quản lý global state (slices, RTK Query/thunks). |
| `react-redux` | `^9.3.1` | Kết nối Redux store với React components. |
| `axios` | `^1.22.0` | HTTP client giao tiếp với Backend API. |

---

## 3. UI, Styling & Typography

| Gói | Phiên bản | Vai trò |
| :--- | :--- | :--- |
| `tailwindcss` + `@tailwindcss/vite` | `^4.3.5` | Framework CSS utility-first (Tailwind v4 tích hợp trực tiếp qua Vite plugin). |
| `shadcn` | `^4.24.1` | Hệ thống UI component copy-paste & CLI quản lý component. |
| `@base-ui/react` | `^1.9.0` | Headless UI primitives làm nền cho các component shadcn (thay vì Radix UI). |
| `lucide-react` | `^1.91.0` | Bộ icon vector chuẩn cho shadcn. |
| `class-variance-authority` | `^0.7.1` | Định nghĩa các biến thể (variants) cho component UI. |
| `cn` | `^0.5.2` | Tiện ích gộp class Tailwind (export tại `src/lib/utils.ts`). |
| `tw-animate-css` | `^1.4.0` | Các lớp tiện ích animation tương thích Tailwind v4. |
| `@fontsource-variable/geist` | `^5.3.1` | Font chữ `Geist Variable` dùng mặc định cho toàn app. |

**Cấu hình Design System (`components.json` & `src/index.css`):**
- Style shadcn: **`base-nova`** (`rsc: false`, `tsx: true`, `baseColor: "neutral"`, `cssVariables: true`).
- Hệ màu sử dụng không gian màu **OKLCH**, hỗ trợ sẵn chế độ sáng (`:root`) và tối (`.dark`).
- Biến CSS được khai báo qua `@theme inline` theo chuẩn Tailwind CSS v4.

---

## 4. Chất lượng mã nguồn (Linting)

| Gói | Phiên bản | Vai trò |
| :--- | :--- | :--- |
| `oxlint` | `^1.94.0` | Linter viết bằng Rust tốc độ cao, thay thế ESLint. |

**Cấu hình (`.oxlintrc.json`):**
- Kích hoạt các plugin: `react`, `typescript`, `oxc`.
- Các rule nổi bật:
  - `react/rules-of-hooks`: `"error"`
  - `react/only-export-components`: `["warn", { "allowConstantExport": true }]`

---

## 5. Thư viện dự kiến bổ sung theo đặc tả hệ thống (`MoTaHeThong.docx`)

Dựa trên các phân hệ trong [MoTaHeThong.docx](./MoTaHeThong.docx) và [openapi.yaml](./openapi.yaml), các nhóm thư viện sau sẽ cần cài đặt thêm khi triển khai từng phân hệ tương ứng:

| Phân hệ / Nhu cầu | Thư viện đề xuất | Mục đích sử dụng |
| :--- | :--- | :--- |
| **Dashboard trực quan (Admin)** | `echarts`, `echarts-for-react` (+ Vietnam GeoJSON) | Vẽ Bản đồ Choropleth Việt Nam (sản lượng cung ứng & sức tiêu thụ) và Biểu đồ Scatter Plot 4 góc phần tư hiệu suất HTX. |
| **Truy xuất & Vận đơn** | Thư viện QR Code (`qrcode.react`) & Bar Code (`jsbarcode`) | Hiển thị / tải mã QR truy xuất lô hàng (`/trace/:batchCode`) và in phiếu vận đơn Bar Code cho từng `SubOrder`. |
| **Form & Validation** | `react-hook-form` + `zod` | Kiểm tra dữ liệu form đăng ký Buyer/HTX (MST, tọa độ), nộp chứng nhận OCOP, checkout và tạo khiếu nại ODR. |
| **Formatter & Testing** | Prettier / Biome / oxfmt, Vitest + Testing Library | Đồng bộ format code toàn nhóm và viết unit/component test. |

