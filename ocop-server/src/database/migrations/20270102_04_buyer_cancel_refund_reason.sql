-- Bổ sung lý do hoàn tiền khi Buyer tự hủy đơn con (PENDING) trước khi HTX xác nhận
-- Chạy câu lệnh ALTER TYPE ... ADD VALUE ngoài transaction block để tương thích PostgreSQL trên Neon
ALTER TYPE "refunds_reason_type_enum" ADD VALUE IF NOT EXISTS 'BUYER_CANCELLED_BEFORE_CONFIRM';
