// Khớp 100% các schema Checkout, MasterOrder, SubOrder trong ocop-server (order.interface.ts & openapi.yaml)

export type SubOrderStatus =
  'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED' | 'RETURNED'

export type SubOrderDisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED'

export type ShippingMethod =
  'STANDARD_3PL' | 'LOCAL_EXPRESS' | 'CONSOLIDATED_ROUTE'

export type OrderPaymentStatus =
  'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'

export type DistanceSource = 'HAVERSINE_ESTIMATED'

export type FeeSource = 'ESTIMATED_SIMULATION'

// Request body cho POST /api/v1/checkout/preview (4 trường địa chỉ/tọa độ optional, BE tự fallback từ buyer_businesses)
export interface CheckoutPreviewPayload {
  cartItemIds: string[]
  shippingAddress?: string
  provinceCode?: string
  destLat?: number
  destLng?: number
}

// Chi tiết báo giá vận chuyển từng HTX trả về từ POST /api/v1/checkout/preview
export interface QuoteSubOrder {
  coopId: string
  cooperativeName: string
  subTotal: number
  shippingFee: number
  totalAmount: number
  shippingMethod: ShippingMethod
  distanceKm: number
  totalWeightKg: number
  estimatedDays: number
  isHighShippingRatio: boolean
  distanceSource: DistanceSource
  feeSource: FeeSource
  isFallback: boolean
  shippingNote: string
}

// Schema `Quote` (response của POST /api/v1/checkout/preview)
export interface CheckoutQuote {
  quoteId: string
  subTotal: number
  shippingFee: number
  totalAmount: number
  expiresAt: string
  shippingAddress: string
  provinceCode: string | null
  destLat: number
  destLng: number
  subOrders: QuoteSubOrder[]
}

// Request body cho POST /api/v1/orders (kèm header Idempotency-Key: uuid)
export interface CreateOrderPayload {
  quoteId: string
  receiverName: string
  receiverPhone: string
  note?: string
}

// Schema `SubOrderItem` (chi tiết dòng sản phẩm kèm mã lô FEFO đã phân bổ)
export interface SubOrderItem {
  productId: string
  batchId: string
  batchCode: string
  productName: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

// Schema `SubOrder` (đơn con theo từng Hợp tác xã)
export interface SubOrder {
  id: string
  orderCode: string
  coopId: string
  cooperativeName: string
  orderStatus: SubOrderStatus
  shippingMethod: ShippingMethod
  subTotal: number
  shippingFee: number
  trackingCode: string | null
  rejectReason: string | null
  deliveredAt: string | null
  simulatedDeliveryAt: string | null
  buyerConfirmedAt: string | null
  reviewedProductIds: string[]
  disputeStatus?: SubOrderDisputeStatus | null
  createdAt: string
  items: SubOrderItem[]
}

// Schema `MasterOrder` (đơn tổng của Buyer gồm nhiều SubOrder)
export interface MasterOrder {
  id: string
  orderCode: string
  paymentStatus: OrderPaymentStatus
  subTotal: number
  shippingFee: number
  totalAmount: number
  receiverName: string
  receiverPhone: string
  shippingAddress: string
  note: string | null
  createdAt: string
  subOrders?: SubOrder[]
}

// Query params cho GET /api/v1/orders
export interface ListBuyerOrdersParams {
  page?: number
  limit?: number
}

// Query params cho GET /api/v1/htx/sub-orders
export interface ListHtxSubOrdersParams {
  keyword?: string
  status?: SubOrderStatus
  page?: number
  limit?: number
}

// Response phân trang cho GET /api/v1/htx/sub-orders
export interface PaginatedSubOrdersResponse {
  items: SubOrder[]
  page: number
  total: number
}

// Request body cho POST /api/v1/htx/sub-orders/{subOrderId}/reject
export interface RejectSubOrderPayload {
  reason: string
}

// Request body cho POST /api/v1/sub-orders/{subOrderId}/cancel
export interface CancelSubOrderPayload {
  reason?: string
}

// Bộ lọc UI cho trang quản lý đơn hàng của HTX
export interface SellerOrdersFilter {
  keyword: string
  status: SubOrderStatus | 'ALL'
}
