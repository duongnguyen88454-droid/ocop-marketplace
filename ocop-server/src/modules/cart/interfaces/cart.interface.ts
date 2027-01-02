/**
 * Kiểu dữ liệu trả về chuẩn cho các API Giỏ hàng (`#10`–`#13`).
 * Khớp các schema `CartItem`, `CartGroup`, `CartResponse` trong `openapi.yaml`.
 */
export type CartUnavailableReason =
  | 'PRODUCT_UNAVAILABLE'
  | 'COOPERATIVE_SUSPENDED'
  | 'OUT_OF_STOCK'
  | 'BELOW_MOQ';

export interface CartWholesaleTierView {
  minQuantity: number;
  unitPrice: number;
}

export interface CartItemView {
  itemId: string;
  productId: string;
  productName: string;
  thumbnailUrl: string | null;
  quantity: number;
  moq: number;
  availableStock: number;
  unitPrice: number;
  lineTotal: number;
  isAvailable: boolean;
  unavailableReason: CartUnavailableReason | null;
  tiers: CartWholesaleTierView[];
}

export interface CartGroupView {
  coopId: string;
  cooperativeName: string;
  subtotal: number;
  items: CartItemView[];
}

export interface CartResponse {
  groups: CartGroupView[];
  totalItems: number;
  estimatedSubtotal: number;
}
