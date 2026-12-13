# Quy ước phát triển (Conventions)

Tài liệu này định nghĩa các quy ước chung giúp mã nguồn trong `ocop-client` nhất quán và dễ bảo trì.

---

## 1. Quy ước đặt tên (Naming Conventions)

| Đối tượng | Quy ước | Ví dụ |
| :--- | :--- | :--- |
| Thư mục | `kebab-case` | `src/features/products/`, `src/components/ui/` |
| React Component (`.tsx`) | `PascalCase` (trừ `components/ui/*` theo chuẩn shadcn dùng `kebab-case`) | `ProductCard.tsx`, `src/components/ui/button.tsx` |
| Custom Hooks | `camelCase`, bắt đầu bằng `use` | `useProducts.ts`, `useDebounce.ts` |
| Utilities / API / Config | `camelCase` hoặc `kebab-case` nhất quán | `formatCurrency.ts`, `productApi.ts` |
| Types / Interfaces | `PascalCase` | `Product`, `OrderStatus`, `ProducerProfile` |
| Hằng số toàn cục | `UPPER_SNAKE_CASE` | `API_BASE_URL`, `DEFAULT_PAGE_SIZE` |

---

## 2. Quy tắc Import

- **Ưu tiên dùng path alias `@/`** cho import từ các thư mục gốc trong `src/`, tránh dùng đường dẫn tương đối quá sâu (`../../../`):
  ```ts
  import { Button } from '@/components/ui/button'
  import { cn } from '@/lib/utils'
  import type { Product } from '@/features/products'
  ```
- **Dùng `import type` khi import kiểu dữ liệu:**
  Do `tsconfig.app.json` bật `verbatimModuleSyntax: true`, mọi import chỉ dùng cho kiểu TypeScript **bắt buộc** viết với từ khóa `type`:
  ```ts
  import type { ReactNode } from 'react'
  ```
- **Tránh dùng các cú pháp TypeScript không thể xóa (non-erasable syntax):**
  Do bật `erasableSyntaxOnly: true`, tránh dùng `enum` hoặc `namespace` — thay bằng union type (`type OrderStatus = 'pending' | 'paid' | 'shipped'`) hoặc `as const` object.

---

## 3. Quy ước UI & Styling

- **Ưu tiên Tailwind CSS v4:** Sử dụng utility classes và design tokens đã khai báo trong `src/index.css` (`bg-background`, `text-foreground`, `bg-primary`, `border-border`...) để tự động tương thích cả Light/Dark mode.
- **Dùng `cn()` khi nối class động:**
  ```tsx
  import { cn } from '@/lib/utils'

  <div className={cn('rounded-lg border p-4', isActive && 'border-primary')} />
  ```
- **Không sửa tùy tiện nguyên lý Base UI trong `components/ui/`:** Dự án dùng `@base-ui/react` thay vì Radix UI — lưu ý API của Base UI (ví dụ prop `render` thay vì `asChild`).

---

## 4. Kiểm tra trước khi commit

Luôn chạy hai lệnh sau để đảm bảo không có lỗi kiểu và lỗi lint:

```bash
npm run lint
npm run build
```

