import { customizeAxios } from '@/lib/axios'
import type { PaginatedResult } from '@/utils'

import type {
  CancelSubOrderPayload,
  CheckoutPreviewPayload,
  CheckoutQuote,
  CreateOrderPayload,
  ListBuyerOrdersParams,
  ListHtxSubOrdersParams,
  MasterOrder,
  PaginatedSubOrdersResponse,
  RejectSubOrderPayload,
  SubOrder,
} from '../types/order.types'

// API #14: Xem trước báo giá & phí vận chuyển đa điểm theo từng HTX
export async function previewCheckout(
  payload: CheckoutPreviewPayload,
): Promise<CheckoutQuote> {
  const { data } = await customizeAxios.post<CheckoutQuote>(
    '/checkout/preview',
    payload,
  )
  return data
}

// API #15: Chốt đơn hàng (tách đơn theo HTX + trừ tồn kho FEFO) kèm Idempotency-Key
export async function createOrder(
  payload: CreateOrderPayload,
  idempotencyKey: string,
): Promise<MasterOrder> {
  const { data } = await customizeAxios.post<MasterOrder>('/orders', payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return data
}

// API #16: Lấy danh sách đơn hàng tổng của Buyer
export async function getBuyerOrders(
  params: ListBuyerOrdersParams = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<MasterOrder>> {
  const { data } = await customizeAxios.get<PaginatedResult<MasterOrder>>(
    '/orders',
    { params, signal },
  )
  return data
}

// API #17: Lấy chi tiết 1 đơn hàng tổng kèm các đơn con & mã lô FEFO
export async function getBuyerOrderDetail(
  orderId: string,
  signal?: AbortSignal,
): Promise<MasterOrder> {
  const { data } = await customizeAxios.get<MasterOrder>(`/orders/${orderId}`, {
    signal,
  })
  return data
}

// API #18: Danh sách đơn con thuộc HTX đang đăng nhập
export async function getHtxSubOrders(
  params: ListHtxSubOrdersParams = {},
  signal?: AbortSignal,
): Promise<PaginatedSubOrdersResponse> {
  const { data } = await customizeAxios.get<PaginatedSubOrdersResponse>(
    '/htx/sub-orders',
    { params, signal },
  )
  return data
}

// API #19: HTX xác nhận đơn con
export async function confirmHtxSubOrder(
  subOrderId: string,
): Promise<SubOrder> {
  const { data } = await customizeAxios.post<SubOrder>(
    `/htx/sub-orders/${subOrderId}/confirm`,
  )
  return data
}

// Buyer xác nhận đã nhận hàng sớm (giải ngân ngay & đóng cửa sổ ODR)
export async function confirmSubOrderReceipt(
  subOrderId: string,
): Promise<SubOrder> {
  const { data } = await customizeAxios.post<SubOrder>(
    `/sub-orders/${subOrderId}/confirm-receipt`,
  )
  return data
}

// Buyer tự hủy đơn con đang PENDING trước khi HTX xác nhận
export async function cancelBuyerSubOrder(
  subOrderId: string,
  payload: CancelSubOrderPayload = {},
): Promise<SubOrder> {
  const { data } = await customizeAxios.post<SubOrder>(
    `/sub-orders/${subOrderId}/cancel`,
    payload,
  )
  return data
}

// API #20: HTX từ chối đơn con (tự hoàn kho FEFO)
export async function rejectHtxSubOrder(
  subOrderId: string,
  payload: RejectSubOrderPayload,
): Promise<SubOrder> {
  const { data } = await customizeAxios.post<SubOrder>(
    `/htx/sub-orders/${subOrderId}/reject`,
    payload,
  )
  return data
}
