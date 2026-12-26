// Khớp chính xác enum `sub_orders_order_status_enum` đã tạo trên Neon PostgreSQL
// Lưu ý: Không có giá trị REJECTED; khi HTX từ chối đơn con sẽ chuyển sang CANCELLED.
export enum SubOrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED',
}
