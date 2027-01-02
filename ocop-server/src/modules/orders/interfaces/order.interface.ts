import type {
  DisputeStatus,
  OrderPaymentStatus,
  ShippingMethod,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import type { DistanceSource, FeeSource } from '../shipping/shipping.types.js';

/**
 * Chi tiết 1 dòng sản phẩm trong đơn hàng con, gắn trực tiếp `batchId` và `batchCode` FEFO.
 * Khớp schema `SubOrderItem` trong `openapi.yaml`.
 */
export interface SubOrderItemResponse {
  productId: string;
  batchId: string;
  batchCode: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

/**
 * Đơn hàng con tách theo từng Hợp tác xã (`SubOrder`).
 * Khớp schema `SubOrder` trong `openapi.yaml` (bổ sung `orderCode` và `createdAt` để HTX tra cứu đơn).
 */
export interface SubOrderResponse {
  id: string;
  orderCode: string;
  coopId: string;
  cooperativeName: string;
  orderStatus: SubOrderStatus;
  shippingMethod: ShippingMethod;
  subTotal: number;
  shippingFee: number;
  trackingCode: string | null;
  rejectReason: string | null;
  deliveredAt: Date | null;
  simulatedDeliveryAt: Date | null;
  confirmDeadlineAt?: Date | null;
  shipDeadlineAt?: Date | null;
  buyerConfirmedAt: Date | null;
  reviewedProductIds: string[];
  disputeStatus: DisputeStatus | null;
  createdAt: Date;
  items: SubOrderItemResponse[];
}

/**
 * Đơn hàng tổng của Buyer (`MasterOrder`), chứa danh sách các `SubOrder` đã tách theo HTX.
 * Khớp schema `MasterOrder` trong `openapi.yaml`.
 */
export interface MasterOrderResponse {
  id: string;
  orderCode: string;
  paymentStatus: OrderPaymentStatus;
  subTotal: number;
  shippingFee: number;
  totalAmount: number;
  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
  note: string | null;
  paymentExpiresAt?: Date | null;
  requireVatInvoice?: boolean;
  createdAt: Date;
  subOrders: SubOrderResponse[];
}

/**
 * Ảnh chụp (snapshot) của từng dòng sản phẩm lưu trong `checkout_quotes.snapshot_json`.
 * Dùng để đối chiếu lại giá (`PRICE_CHANGED`) và xóa đúng các dòng giỏ hàng khi chốt đơn #15.
 */
export interface CheckoutQuotedItemSnapshot {
  cartItemId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CheckoutSubOrderQuoteResponse {
  coopId: string;
  cooperativeName: string;
  subTotal: number;
  shippingFee: number;
  totalAmount: number;
  shippingMethod: ShippingMethod;
  distanceKm: number;
  totalWeightKg: number;
  estimatedDays: number;
  isHighShippingRatio: boolean;
  distanceSource: DistanceSource;
  feeSource: FeeSource;
  isFallback: boolean;
  shippingNote: string;
}

export interface CheckoutSubOrderSnapshot
  extends CheckoutSubOrderQuoteResponse {
  items: CheckoutQuotedItemSnapshot[];
}

export interface CheckoutQuoteSnapshot {
  shippingAddress: string;
  provinceCode: string | null;
  destLat: number;
  destLng: number;
  subTotal: number;
  shippingFee: number;
  totalAmount: number;
  subOrders: CheckoutSubOrderSnapshot[];
}

/**
 * Kết quả trả về của API #14 (`POST /api/v1/checkout/preview`), khớp schema `Quote` trong `openapi.yaml`
 * kèm metadata minh bạch cho phí vận chuyển mô phỏng B2B.
 */
export interface CheckoutPreviewResponse {
  quoteId: string;
  subTotal: number;
  shippingFee: number;
  totalAmount: number;
  expiresAt: Date;
  shippingAddress: string;
  provinceCode: string | null;
  destLat: number;
  destLng: number;
  subOrders: CheckoutSubOrderQuoteResponse[];
}
