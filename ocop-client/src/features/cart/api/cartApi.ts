import { customizeAxios } from '@/lib/axios'

import type {
  AddCartItemPayload,
  CartResponse,
  UpdateCartItemPayload,
} from '../types/cart.types'

// API #10: Lấy giỏ hàng hiện tại của Buyer (gom nhóm theo từng HTX)
export async function getCart(): Promise<CartResponse> {
  const { data } = await customizeAxios.get<CartResponse>('/cart')
  return data
}

// API #11: Thêm sản phẩm vào giỏ hàng (hoặc cộng dồn số lượng)
export async function addCartItem(
  payload: AddCartItemPayload,
): Promise<CartResponse> {
  const { data } = await customizeAxios.post<CartResponse>(
    '/cart/items',
    payload,
  )
  return data
}

// API #12: Cập nhật số lượng 1 dòng trong giỏ hàng
export async function updateCartItem(
  itemId: string,
  payload: UpdateCartItemPayload,
): Promise<CartResponse> {
  const { data } = await customizeAxios.patch<CartResponse>(
    `/cart/items/${itemId}`,
    payload,
  )
  return data
}

// API #13: Xóa 1 dòng sản phẩm khỏi giỏ hàng
export async function removeCartItem(itemId: string): Promise<CartResponse> {
  const { data } = await customizeAxios.delete<CartResponse>(
    `/cart/items/${itemId}`,
  )
  return data
}

