import { customizeAxios } from '@/lib/axios'

import type {
  CreateOrderPaymentPayload,
  CreateOrderPaymentResponse,
  OrderPaymentStatusResponse,
} from '../types/payment.types'

export async function createOrderPayment(
  orderId: string,
  payload: CreateOrderPaymentPayload,
): Promise<CreateOrderPaymentResponse> {
  const { data } = await customizeAxios.post<CreateOrderPaymentResponse>(
    `/orders/${orderId}/payments`,
    payload,
  )
  return data
}

export async function getOrderPaymentStatus(
  orderId: string,
  signal?: AbortSignal,
): Promise<OrderPaymentStatusResponse> {
  const { data } = await customizeAxios.get<OrderPaymentStatusResponse>(
    `/orders/${orderId}/payments/status`,
    { signal },
  )
  return data
}
