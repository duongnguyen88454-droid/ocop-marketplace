import { customizeAxios } from '@/lib/axios'
import type { PaginatedResult } from '@/utils'

import type {
  CompleteRefundPayload,
  ListAdminRefundsParams,
  RefundItem,
} from '../types/refund.types'

// Lấy danh sách hàng đợi hoàn tiền cho Admin (GET /api/v1/admin/refunds)
export async function getAdminRefunds(
  params: ListAdminRefundsParams = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<RefundItem>> {
  const { data } = await customizeAxios.get<PaginatedResult<RefundItem>>(
    '/admin/refunds',
    { params, signal },
  )
  return data
}

// Admin xác nhận đã hoàn tiền kèm mã giao dịch (POST /api/v1/admin/refunds/:refundId/complete)
export async function completeAdminRefund(
  refundId: string,
  payload: CompleteRefundPayload,
): Promise<RefundItem> {
  const { data } = await customizeAxios.post<RefundItem>(
    `/admin/refunds/${encodeURIComponent(refundId)}/complete`,
    payload,
  )
  return data
}

