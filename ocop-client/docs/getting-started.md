# Hướng dẫn khởi chạy (Getting Started)

## 1. Yêu cầu môi trường

- **Node.js:** Khuyến nghị phiên bản LTS mới nhất (Node 20+ hoặc 22+).
- **Package manager:** `npm` (dự án sử dụng `package-lock.json`).

---

## 2. Cài đặt & chạy dự án

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy môi trường phát triển (Vite HMR)
npm run dev
```

---

## 3. Các lệnh (Scripts) hiện có

| Lệnh | Mô tả |
| :--- | :--- |
| `npm run dev` | Khởi động dev server của Vite với Hot Module Replacement. |
| `npm run build` | Kiểm tra kiểu TypeScript (`tsc -b`) và build bản production vào `dist/`. |
| `npm run preview` | Xem trước bản build production trong thư mục `dist/`. |
| `npm run lint` | Chạy `oxlint` để kiểm tra lỗi code và quy tắc React/TypeScript. |

---

## 4. Thêm UI component từ shadcn

Dự án đã cấu hình sẵn `components.json` với style `base-nova` trên nền `@base-ui/react`. Để thêm component mới vào `src/components/ui/`:

```bash
npx shadcn@latest add input
npx shadcn@latest add card dialog badge
```

Các component được cài sẽ tự động đặt trong `src/components/ui/` và dùng alias `@/lib/utils`.

---

## 5. Lưu ý khi bắt đầu code lần đầu

- File `src/App.tsx` và `src/App.css` hiện vẫn là template khởi tạo mặc định của Vite. Khi dựng layout chính của ứng dụng OCOP, nên xóa `src/App.css` và thay thế nội dung `src/App.tsx` bằng router/providers từ `src/app/` để tránh xung đột style với Tailwind CSS v4.

