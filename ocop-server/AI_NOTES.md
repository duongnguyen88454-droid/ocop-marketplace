# AI_NOTES — Ghi chú kiến trúc & cơ chế giao dịch (Tuần 2: Payment, Escrow 48h, ODR, Payout)

Tài liệu này tóm tắt các điểm kỹ thuật quan trọng để dễ kiểm tra, debug và bảo trì về sau.

## 1. Thứ tự khóa dòng (`pessimistic_write` / `FOR UPDATE`) chống Deadlock
Mọi Transaction ghi chép tài chính và trạng thái đơn hàng tuân thủ nghiêm ngặt 1 thứ tự khóa duy nhất (từ cha xuống con):

1. `orders` (khóa trước bằng `orderId` từ lookup nhẹ không khóa)
2. `sub_orders` (`ORDER BY id ASC`)
3. Nhánh nghiệp vụ cụ thể:
   - Đặt đơn `#15`: `products` (`productId ASC`) -> `product_batches` (`expiry_date ASC, id ASC`)
   - Hoàn kho `#20` / `expireUnpaidOrders` / `expireOverdueConfirmSubOrders`: `product_batches` (`batchId ASC`)
   - Thanh toán Webhook/IPN: `payments` -> `split_ledgers`
   - Giải ngân / ODR: `disputes` -> `split_ledgers`
   - Giảm trừ lượt bán khi `DISPUTE_REFUND`: `products` (`productId ASC`)
4. `cooperatives` (`ORDER BY id ASC` — **luôn khóa sau cùng** khi cập nhật `escrow_balance` / `wallet_balance`).

Đối với Weekly Payout (`payout-batches-command.repository.ts`):
- `generateWeeklyPayoutBatchesWithLock`: khóa `cooperatives` (`ORDER BY id ASC`).
- `cancelPayoutBatchWithLock`: khóa `payout_batches` -> `cooperatives`.

## 2. Xử lý `OVERPAYMENT` & Partial Unique Index
- Bảng `payments` có partial unique index `uq_payments_one_paid_per_order` (`WHERE status = 'PAID'`).
- Trong `PaymentsCommandRepository.handleVerifiedPaymentSuccess`:
  - Khóa `orders` trước rồi khóa `payments` nên 2 webhook khác kênh (`VIETQR` và `VNPAY`) bắn đồng thời cho cùng 1 `orderId` sẽ chạy tuần tự.
  - Phiên thứ nhất đưa `orders.payment_status -> PAID` và `payments.status -> PAID`.
  - Phiên thứ hai thấy `isOrderPayable === false` nên ghi `payments.status = 'OVERPAYMENT'` (không bao giờ đụng index `PAID` lỗi `23505`) và tự sinh phiếu `refunds` (`reason_type = 'OVERPAYMENT'`).
  - Các giao dịch đến muộn sau khi đơn quá hạn TTL 15 phút hoặc đã `FAILED`/`CANCELLED` cũng đi vào nhánh `OVERPAYMENT` này.

## 3. Cronjob nền & Neon `-pooler` (`PgBouncer`)
- File: `src/modules/payments/jobs/payment-cron.service.ts`.
- Do `DATABASE_URL` trên Neon đi qua endpoint `-pooler` (PgBouncer chế độ *Transaction Pooling*), session-level `pg_try_advisory_lock` không an toàn nếu kết nối vật lý bị tráo giữa các câu lệnh ngoài transaction.
- Giải pháp đã cài trong `withAdvisoryLock`:
  - Mở `QueryRunner` riêng + `qr.startTransaction()` (PgBouncer ghim cố định 1 kết nối PostgreSQL suốt vòng đời transaction).
  - Gọi `SELECT pg_try_advisory_xact_lock($1)` và chạy từng batch nhỏ độc lập bên trong.
  - `finally` luôn `rollbackTransaction()` + `release()` — đảm bảo tự động nhả khóa ngay cả khi crash/timeout, không bao giờ treo session lock.

## 4. Nguồn sự thật duy nhất cho `products.sold_count`
- `products.sold_count` là nguồn sự thật duy nhất trên toàn hệ thống (`#7`, `#8`, `#9` public và Seller dashboard):
  - Tăng atomic theo `productId ASC` khi HTX bấm `#22 deliver` (`SHIPPING -> DELIVERED`).
  - Giảm trừ atomic bằng `GREATEST(0, "sold_count" - qty)` khi Admin phân xử `ODR REFUND` (`DELIVERED -> RETURNED`).

## 5. Dấu vết kiểm toán khi hủy Payout (`POST /admin/payout-batches/:batchId/cancel`)
- Khi Admin tạo lệnh Payout tuần (`generateWeeklyPayoutBatchesWithLock`), danh sách `includedLedgerIds` và `includedSubOrderIds` của kỳ đó được chụp lưu ngay trong `payout_batches.bank_snapshot` (cột JSONB).
- Khi Admin hủy lệnh chưa chuyển khoản (`PENDING_TRANSFER -> CANCELLED`), tiền được cộng trả lại `cooperatives.wallet_balance`, ghi thêm dòng nhật ký `wallet_transactions` (`PAYOUT_REVERSAL`), và dấu vết `includedLedgerIds`/`includedSubOrderIds` vẫn còn nguyên vẹn trên `payout_batches.bank_snapshot` phục vụ đối chiếu kiểm toán.

## 6. Công cụ Demo (`ENABLE_PAYMENT_DEMO_TOOLS`) & `VNPAY_RETURN_URL`
- Toàn bộ 3 endpoint trong `PaymentDemoController` (`/api/v1/demo/payments/...`) được bảo vệ ở cấp Controller bởi `PaymentDemoEnabledGuard` + `JwtAuthGuard` + `RolesGuard`.
- Khi `ENABLE_PAYMENT_DEMO_TOOLS !== 'true'`, cả 3 route trả `403 DEMO_TOOLS_DISABLED`.
- Endpoint `simulate-paid` kiểm tra nếu caller là `BUYER` thì bắt buộc phải là chủ đơn (`order.buyerId === user.id`).
- `VnpaySandboxProvider` cấu hình `vnp_ReturnUrl` trỏ thẳng về URL Frontend (`VNPAY_RETURN_URL`); Backend không tin `returnUrl` để cộng tiền mà chỉ ghi sổ khi IPN/Webhook hoặc đối soát chữ ký hợp lệ xác nhận, trong lúc FE gọi polling `GET /api/v1/orders/:orderId/payments/status`.
