// Khớp 100% các schema Cart trong ocop-server/docs/openapi.yaml

export type CartItemUnavailableReason =
  | 'PRODUCT_UNAVAILABLE'
  | 'COOPERATIVE_SUSPENDED'
  | 'OUT_OF_STOCK'
  | 'BELOW_MOQ'

export interface CartWholesaleTier {
  minQuantity: number
  unitPrice: number
}

// Schema `CartItem`
export interface CartItem {
  itemId: string
  productId: string
  productName: string
  thumbnailUrl: string | null
  quantity: number
  moq: number
  availableStock: number
  unitPrice: number
  lineTotal: number
  isAvailable: boolean
  unavailableReason: CartItemUnavailableReason | null
  tiers?: CartWholesaleTier[]
}

// Schema `CartGroup` (nhóm sản phẩm trong giỏ theo từng Hợp tác xã)
export interface CartGroup {
  coopId: string
  cooperativeName: string
  subtotal: number
  items: CartItem[]
}

// Schema `CartResponse` (GET /cart, POST /cart/items, PATCH/DELETE /cart/items/{itemId})
export interface CartResponse {
  groups: CartGroup[]
  totalItems: number
  estimatedSubtotal: number
}

// Request body cho POST /api/v1/cart/items
export interface AddCartItemPayload {
  productId: string
  quantity: number
}

// Request body cho PATCH /api/v1/cart/items/{itemId}
export interface UpdateCartItemPayload {
  quantity: number
}

// Các phương thức thanh toán khả dụng ở bước thanh toán
export type PaymentMethodId = 'BANK_TRANSFER_ESCROW' | 'COD' | 'E_WALLET'

export interface PaymentMethodOption {
  id: PaymentMethodId
  title: string
  description: string
  badge?: string
}

export interface CheckoutReceiverForm {
  receiverName: string
  receiverPhone: string
  shippingAddress: string
  provinceCode: string
  note: string
}

export interface CheckoutRouteState {
  cart?: CartResponse
  selectedIds?: string[]
}

