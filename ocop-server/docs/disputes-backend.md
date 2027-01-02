# Khiếu nại đơn con · Backend

## Điều kiện triển khai

Chỉ chạy phiên bản này trên cơ sở dữ liệu đã áp dụng `src/database/migrations/20270102_01_dispute_evidence.sql`. Giữ `DB_SYNCHRONIZE=false`. Migration chuyển từ cấu trúc tuần 2, cần chạy đúng một lần trước khi khởi động bản mới. Không dùng migration khởi tạo tuần 2 thay cho bước này.

Migration đối soát đơn con, người mua, HTX, sổ ký quỹ và phiếu hoàn. Chỉ chuyển các hồ sơ có URL ảnh mẫu của placehold.co và khớp điều kiện trong SQL. Nếu phát hiện chứng từ khác hoặc sai lệch, giao dịch dừng để kiểm tra. Đường dẫn gốc được lưu riêng trong bảng `dispute_evidence_archive_20270102` theo mã hồ sơ. API trả về hai mảng rỗng khi không có ảnh thật. Khi tạo hồ sơ hoặc thay bằng chứng, mỗi nhóm vẫn phải có 1–5 ảnh.

Tiếp tục chạy `20270102_02_dispute_settlement.sql` một lần. Chạy riêng lệnh bổ sung giá trị enum trước khối `BEGIN`. Bước này liên kết phiếu với giao dịch đã thu, lưu bản gốc của bút toán cần tách và tính lại trạng thái thanh toán từ các phiếu đã hoàn tất. Kiểm tra các hồ sơ đang xem xét trước khi nâng cấp vì phải xác định người tiếp nhận.

## Hợp đồng API

Các đường dẫn dưới đây dùng tiền tố `/api/v1` và Bearer JWT. Chi tiết tại [OpenAPI](./openapi.yaml).

1. Buyer tải từng ảnh bằng `POST /disputes/images`, multipart trường `file`, tối đa 5 MiB. Kho Cloudinary cần được cấu hình cho ảnh authenticated. Không dùng endpoint upload ảnh công khai. Đường dẫn ảnh cố định, không hết hạn sau 15 phút.
2. Buyer gửi `POST /sub-orders/{subOrderId}/disputes` với `reason`, `evidenceImageUrls`, `chatScreenshotUrls` và tùy chọn `batchCode`. Mỗi nhóm 1–5 ảnh. Dùng nguyên URL vừa nhận. Gửi lại cùng nội dung tệp sẽ trùng định danh. Thời gian trao đổi bên ngoài không gia hạn giữ tiền.
3. Dùng `GET /disputes` và `GET /disputes/{disputeId}` để xem hồ sơ và nhận đường dẫn ảnh. FE gọi GET theo đường dẫn trả về (đã bao gồm /api/v1) với Bearer JWT và đọc dạng blob. Buyer và HTX chỉ thấy hồ sơ của mình. Admin xem toàn sàn.
4. Admin tiếp nhận hồ sơ OPEN qua POST /admin/disputes/{disputeId}/review. Chỉ người tiếp nhận được phân xử hồ sơ UNDER_REVIEW. Chi tiết GET trả thêm sản phẩm và mã lô, kèm phân bổ tài chính dành riêng cho Admin.
5. Admin gửi `POST /admin/disputes/{disputeId}/resolve` với `decision` là `RELEASE`, `REFUND` hoặc `PARTIAL_REFUND` và `note`. Hoàn toàn bộ và hoàn một phần đều tạo một phiếu chờ xử lý. Chỉ khi hoàn một phần mới gửi thêm `refundAmount` nguyên từ 1 đến `netCoopAmount` VNĐ. HTX nhận phần còn lại. Buyer giữ hàng trong cả hai trường hợp. Đơn con giữ trạng thái đã giao, số lượng đã bán và tồn kho không đổi. Ký quỹ chuyển REFUND_PENDING, số tiền được khấu trừ tách riêng với phần chuyển sang ví khả dụng. Khi hoàn tất, mã giao dịch phải duy nhất, sổ chuyển REFUNDED. Tổng tiền hoàn trên giao dịch PAID xác định trạng thái thanh toán của đơn. Hoàn tiền thanh toán dư không đổi trạng thái đơn. Chỉ hiển thị đã hoàn khi `refundStatus=COMPLETED` sau `POST /admin/refunds/{refundId}/complete`. Không suy ra đã chuyển tiền cho Buyer từ trạng thái đơn hoặc sổ cái.

## Kiểm tra tách biệt

- Chạy `npm test`, `npm run lint` và `npm run build` trong ocop-server.
- Chuẩn bị PostgreSQL riêng tại 127.0.0.1 cổng 55483 với tài khoản odr, mật khẩu qua PGPASSWORD và quyền tạo DB thử cùng extension uuid-ossp. Chạy `node test/disputes-postgres.cjs` sau build. Script tạo DB riêng odr_test_<timestamp>, bảng và giao dịch thử, không sử dụng DATABASE_URL, không chạy trên DB đã có bảng.
- Kiểm tra thêm trên môi trường thử nghiệm có Cloudinary thật trước khi phát hành. Dùng ảnh thử không chứa thông tin cá nhân, kiểm tra quyền của Buyer, HTX và Admin. Kiểm thử PostgreSQL mô phỏng kho ảnh.
