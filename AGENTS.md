---
description: Quy chuẩn kiến trúc, code, đồng bộ OpenAPI và phong cách UI/UX cho Frontend ocop-client.
---

# Quy chuẩn làm việc Frontend (`ocop-client`)

Áp dụng bắt buộc cho mọi thay đổi trong thư mục `ocop-client/`:

## 1. Kiến trúc thư mục & Tổ chức mã nguồn
- **Feature-based + Adaptive Desktop/Mobile:**
  - Mỗi tính năng đặt trong `src/features/<feature>/` theo cấu trúc:
    - `components/desktop/` — giao diện Laptop / Desktop.
    - `components/mobile/` — giao diện Mobile.
    - `components/shared/` — component con dùng chung, chia tiếp thư mục con theo từng nhóm nhỏ cho dễ quản lý.
    - `hooks/`, `types/`, `api/`
  - Chuyển đổi Desktop vs Mobile ở cấp Page bằng hook dùng chung `useIsMobileDevice()` (trong `src/hooks/`).
- **Vị trí lưu Types nghiêm ngặt:**
  - `types` **chỉ** đặt trong `src/features/<feature>/types/` hoặc `src/types/` (dùng chung toàn app).
  - **Tuyệt đối không** tạo file hoặc thư mục `types` bên trong `components/`.
- **Tập trung dữ liệu Mock:**
  - **100% dữ liệu mock** phải đặt trong `src/mocks/` và export qua `src/mocks/index.ts`.
  - Không hardcode dữ liệu mẫu trực tiếp trong component để sau này gỡ mock chỉ cần xóa `src/mocks/`.

## 2. Nguyên tắc viết code & Tách nhỏ Component
- **Tách nhỏ ngay từ đầu:** Không viết component lớn gộp nhiều trách nhiệm. Chia sẵn thành các component nhỏ (~40–100 dòng), mỗi file đảm nhận một phần UI rõ ràng.
- **Ưu tiên tái sử dụng & không tự chế lại bánh xe:**
  - Trước khi viết mới, luôn kiểm tra xem dự án đã có component tái sử dụng được chưa.
  - Ưu tiên dùng thư viện UI/headless uy tín (`shadcn/ui`, `@stepperize/react`, `@tanstack/react-table`, `lucide-react`, `leaflet`, `echarts`, ...) và tích hợp API bên thứ ba thay vì tự xây dựng từ đầu.
  - Luôn kiểm tra tính tương thích với stack hiện tại (**React 19, Vite 8, TypeScript 7, Tailwind CSS v4**) trước khi tích hợp.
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
- **Quy trình cuốn chiếu:**
  - Phân lớp bố cục (Header / Body / các khu vực chính) trước → thống nhất cấu trúc → rồi mới code chi tiết từng phần.
  - Không tự ý thiết kế lại ngoài phạm vi yêu cầu; bám sát ảnh mẫu và tinh chỉnh theo phản hồi thực tế của người dùng.

