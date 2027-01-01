---
description: Quy chuẩn kiến trúc, code, đồng bộ OpenAPI và phong cách UI/UX cho toàn dự án (Frontend ocop-client & Backend ocop-server).
---

# Nguyên tắc chung toàn dự án (Frontend & Backend)

- **Tuyệt đối KHÔNG thêm cơ chế tương thích ngược (No Backward Compatibility / Legacy Shims):**
  - Không viết bảng map dữ liệu cũ (`LEGACY_*`), nhánh fallback cho format cũ, hay file re-export giữ tên cũ nhằm tránh phát sinh nợ kỹ thuật (technical debt).
  - Khi thay đổi kiểu dữ liệu, cấu trúc hoặc nghiệp vụ: cập nhật dứt điểm toàn bộ mã nguồn (và làm sạch dữ liệu cũ trong DB nếu cần) theo **một chuẩn mới duy nhất**.

---

# Quy chuẩn làm việc Frontend (`ocop-client`)

Áp dụng bắt buộc cho mọi thay đổi trong thư mục `ocop-client/`:
> **Bản đồ định vị Component, Hook, Layout & 12 Feature:** Xem chi tiết tại `ocop-client/AGENTS.md` (đọc trước khi tìm, tái sử dụng hoặc tạo mới bất kỳ component nào).

## 1. Kiến trúc thư mục & Quy chuẩn đặt tên
- **Tầng dùng chung `src/components/`:**
  - `src/components/ui/` — **Chỉ** chứa primitive của `shadcn/ui` (`kebab-case`, quản lý qua `npx shadcn add`). Không đặt component nghiệp vụ hay tự chế vào đây.
  - `src/components/common/` — Toàn bộ component dùng chung toàn app do dự án viết (`PascalCase`: `CloudImageUpload`, `PaginationBar`, `ProvinceSelect`, `SearchBar`, `CollapsibleSection`, `HeroSliderCarousel`, `ProductCard`, `ProductCardSkeleton`, `RelatedProductsBlock`, `PageLoader`).
  - Các nhóm chuyên biệt: `approval/`, `data-table/`, `map/`, `sidebar/`, `skeletons/`.
- **Quy tắc đặt trang (`*Page.tsx`):**
  - Mỗi feature tự sở hữu `src/features/<feature>/pages/` cho toàn bộ trang thuộc nghiệp vụ đó và lazy-load trực tiếp từ `src/app/routes/lazyPages.ts`.
  - `src/pages/` **chỉ** giữ trang hệ thống (`NotFoundPage`) và các trang chờ triển khai (`Dashboard`, `Wallet`, `Disputes`, `ShippingRoutes`, `Articles`).
- **Khuôn chuẩn cho mọi `src/features/<feature>/`:**
  - Phân vai trò rõ ràng khi feature phục vụ ≥ 2 vai trò: `admin/`, `seller/`, `public/` (trang công khai: Home, Products, Stories, Collections, Cooperative), `buyer/` (chỉ khu vực cần đăng nhập Buyer: Cart, Checkout, Orders), và `shared/` (dùng chung giữa các vai trò trong feature).
  - Trong các màn hình công khai / Buyer tách Adaptive Desktop vs Mobile: `desktop/`, `mobile/`, `shared/`, chuyển đổi ở cấp Page bằng `useIsMobileDevice()`.
  - `hooks/` phân theo vai trò (`admin/`, `seller/`, `public/`, `buyer/`) với feature nhiều vai trò; để phẳng nếu feature chỉ phục vụ 1 vai trò.
  - `utils/` chứa helper thuần và cấu hình cột bảng (`build<Scope>Columns.tsx`).
- **Bảng quy ước đặt tên component & file bắt buộc:**
  - Mọi React component dùng **`PascalCase.tsx`** (chỉ `src/components/ui/` dùng `kebab-case` theo shadcn).
  - Trang định tuyến: `<Role><Screen>Page.tsx`
  - Component gốc điều phối màn hình: `<Scope>View.tsx` (không dùng `*Management` hay `*Container`)
  - Thanh lọc / tìm kiếm / tab trạng thái: `<Scope>FilterBar.tsx` (không dùng `*FiltersBar` hay `*TabsBar`)
  - Thanh chỉ số thống kê: `<Scope>StatsBar.tsx` (không dùng `*StatsCards`)
  - Bảng & thao tác dòng: `<Scope>Table.tsx`, `<Scope>RowActions.tsx`, cột bảng trong `utils/build<Scope>Columns.tsx`
  - Popup, Form, Thẻ, Trạng thái: `<Action><Entity>Dialog.tsx`, `<Scope>Form.tsx` + `<Group>Fields.tsx`, `<Entity>Card.tsx` / `<Entity>Row.tsx`, `<Scope>Skeleton.tsx` / `<Scope>EmptyState.tsx`
- **Vị trí lưu Types nghiêm ngặt:**
  - `types` **chỉ** đặt trong `src/features/<feature>/types/` hoặc `src/types/` (dùng chung toàn app).
  - **Tuyệt đối không** tạo file hoặc thư mục `types` bên trong `components/`.
- **Tập trung dữ liệu Mock:**
  - **100% dữ liệu mock** phải đặt trong `src/mocks/` và export qua `src/mocks/index.ts`.
  - Không hardcode dữ liệu mẫu trực tiếp trong component để sau này gỡ mock chỉ cần xóa `src/mocks/`.

## 2. Nguyên tắc viết code & Quy trình chọn / tái sử dụng Component
- **Tách nhỏ ngay từ đầu:** Không viết component lớn gộp nhiều trách nhiệm. Chia sẵn thành các component nhỏ (~40–100 dòng), mỗi file đảm nhận một phần UI rõ ràng.
- **Quy trình 3 bước bắt buộc khi chọn & tái sử dụng Component:**
  1. **Quét & tái sử dụng trong dự án trước:** Luôn kiểm tra `src/components/` (`ui/`, `common/`, `data-table/`, `approval/`, `map/`, `skeletons/`) và `shared/` của các feature khác. Nếu một mẫu UI lặp lại ở nhiều nơi, tách lên `src/components/common/` thành component dùng chung thay vì copy-paste.
  2. **Tìm thư viện ngoài uy tín (nếu dự án chưa có):** Ưu tiên `shadcn/ui` hoặc thư viện cộng đồng uy tín, nhiều người đánh giá cao (`@stepperize/react`, `@tanstack/react-table`, `lucide-react`, `leaflet`, `echarts`, ...) và tích hợp API bên thứ ba thay vì tự chế lại bánh xe. **Bắt buộc kiểm tra tương thích** với stack hiện tại (**React 19, Vite 8, TypeScript 7, Tailwind CSS v4**) trước khi cài đặt.
  3. **Tự code là phương án cuối cùng:** Chỉ tự viết mới khi cả dự án lẫn thư viện bên ngoài đều không đáp ứng được; vẫn tách nhỏ rõ trách nhiệm để tái sử dụng về sau.
- **Trạng thái tải & hoàn thiện UI mặc định:**
  - Mọi trang/khối gọi API phải tích hợp sẵn **Skeleton loading** (tái sử dụng `src/components/skeletons/` và `src/components/ui/skeleton.tsx`), không để hiện nháy trạng thái "Không có dữ liệu" trước khi API trả về.
  - Không để sót khung wireframe nét đứt (`border-dashed`) hoặc nhãn kỹ thuật (`[ComponentName]`) trên giao diện hoàn chỉnh.
- **Quy tắc React JSX:**
  - **Không viết `.map(...)` trực tiếp bên trong `return (...)` của JSX** — luôn gán mảng JSX ra biến trước `return`.
- **Kiểm tra sau khi sửa:** Chạy `npm run lint` và `npm run build` trong `ocop-client` đảm bảo 0 lỗi trước khi báo hoàn tất.

## 3. Đồng bộ chặt chẽ với Backend (`openapi.yaml`)
- Luôn kiểm tra và **khóa interface TypeScript khớp 100% với `ocop-server/docs/openapi.yaml`** trước khi dựng UI để tránh tự suy diễn field; khi BE xong chỉ cần nối API là chạy.
- Nếu UI cần hiển thị trường mà BE chưa có trong spec (ví dụ `weightKg`), đánh dấu nhắc rõ ràng thay vì tự ý bịa schema.

## 4. Phong cách UI/UX & Quy trình làm việc
- **Hệ màu & bề mặt (Buyer):**
  - Nền trang mua hàng dùng **trắng ngà** (`#F8F6F1` — `bg-background`).
  - Khối nội dung nền trắng (`bg-card`) tách khu vực bằng **khoảng trắng & `shadow-xs`** thay vì lạm dụng đường viền nặng; hạn chế hiệu ứng trong suốt.
  - Thống nhất độ bo góc khoảng **12–16px** (`rounded-xl`).
  - Giữ màu **xanh lá chủ đạo (`primary`)** cho giá tiền và nút hành động chính (Thêm vào giỏ, Đặt hàng, Xác nhận thanh toán); màu vàng đồng (`#A6822A`) cho huy hiệu sao OCOP.
- **Tối giản nội dung:** Không nhồi nhét thông tin thừa lên thẻ sản phẩm hay dòng giỏ hàng.
- **Quy trình cuốn chiếu 5 bước khi dựng trang mới:**
  1. Đối chiếu API (`openapi.yaml`) và quét danh sách component tái sử dụng / thư viện cần thiết.
  2. Phân lớp bố cục (Header / Bộ lọc / Body / Modal thao tác) và thống nhất với người dùng trước khi code.
  3. Code tách nhỏ Desktop / Mobile / Shared kèm sẵn Skeleton loading & Empty state.
  4. Nối API thật, chạy `npm run lint` và `npm run build` đảm bảo 0 lỗi.
  5. Người dùng nghiệm thu thực tế → tinh chỉnh nếu cần → chốt xong mới chuyển sang trang tiếp theo.
  - Không tự ý thiết kế lại ngoài phạm vi yêu cầu; bám sát ảnh mẫu và tinh chỉnh theo phản hồi thực tế của người dùng.

---

# Quy chuẩn tổ chức code & trình bày ghi chú (Note) Backend (`ocop-server`)

Áp dụng bắt buộc cho mọi thay đổi trong thư mục `ocop-server/src/modules/`:

## 1. Phân tách thư mục đúng trách nhiệm
- `interfaces/`: Chứa **toàn bộ** interface của module (cả Domain/Response lẫn Repository input/raw-row như `*-repository.interface.ts`). **Không** khai báo interface rải rác trong `repositories/`.
- `mappers/`: Chứa toàn bộ hàm ánh xạ dữ liệu thô DB (`snake_case`) sang chuẩn API/Domain (`camelCase`) và các hàm tính trạng thái dẫn xuất. **Không** để hàm map nằm trong `repositories/`.
- `repositories/`: Chỉ đảm nhận truy vấn đọc/ghi DB (`*-query.repository.ts`, `*-command.repository.ts`).

## 2. Quy chuẩn trình bày ghi chú (Note tiếng Việt theo mẫu `modules/batches/`)
- **Đầu mỗi Class (`/** ... */`):** Ghi rõ vai trò, đường dẫn endpoint đầy đủ (`/api/v1/...`), chuỗi Guard bảo vệ đối với Controller (ví dụ `JwtAuthGuard -> RolesGuard(HTX) -> ApprovedHtxGuard`) và tóm tắt nghiệp vụ chính.
- **Trên mỗi endpoint trong Controller:** Ghi 1 dòng comment ngay trước decorator `@Get/@Post/@Patch/@Delete` theo mẫu:
  - `// METHOD /api/v1/... (mô tả ngắn mục đích & mã trả về nếu đặc biệt)`
- **Bên trong Use-case & Repository:**
  - Comment tiếng Việt ngắn gọn theo từng bước xử lý (`// Bước 1: ...`, `// Bước 2: ...`) cho các luồng nghiệp vụ nhiều bước.
  - Nêu rõ mã lỗi HTTP trả về ở các nhánh chặn quan trọng (`400`, `403`, `404`, `409`) và lý do kỹ thuật khi dùng Transaction / khóa (`pessimistic_read`, `pessimistic_write` / `FOR UPDATE`).
  - Ghi 1 dòng comment giải thích ý nghĩa trên các hằng số nghiệp vụ và hàm helper nội bộ.


