// Khớp 100% các schema Checkout, MasterOrder, SubOrder trong ocop-server/docs/openapi.yaml

export type SubOrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPING'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'

export type ShippingMethod =
  | 'STANDARD_3PL'
  | 'LOCAL_EXPRESS'
  | 'CONSOLIDATED_ROUTE'

export type OrderPaymentStatus =
  | 'UNPAID'
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'

// Request body cho POST /api/v1/checkout/preview
export interface CheckoutPreviewPayload {
  cartItemIds: string[]
  shippingAddress: string
  provinceCode: string
  destLat: number
  destLng: number
}

export interface QuoteSubOrder {
  coopId: string
  cooperativeName: string
  subTotal: number
  shippingFee: number
  totalAmount: number
}

// Schema `Quote` (response của POST /api/v1/checkout/preview)
export interface CheckoutQuote {
  quoteId: string
  subTotal: number
  shippingFee: number
  totalAmount: number
  expiresAt: string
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
  coopId: string
  cooperativeName: string
  orderStatus: SubOrderStatus
  shippingMethod: ShippingMethod
  subTotal: number
  shippingFee: number
  trackingCode: string | null
  rejectReason: string | null
  deliveredAt: string | null
  items: SubOrderItem[]
}

// Schema `MasterOrder` (đơn tổng của Buyer gồm nhiều SubOrder)
export interface MasterOrder {
  id: string
  paymentStatus: OrderPaymentStatus
  totalAmount: number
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
  status?: Exclude<SubOrderStatus, 'RETURNED'>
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

