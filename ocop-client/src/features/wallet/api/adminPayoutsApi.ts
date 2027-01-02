import { customizeAxios } from '@/lib/axios'
import type { PaginatedResult } from '@/utils'

import type {
  CancelPayoutBatchPayload,
  GeneratePayoutBatchesPayload,
  GeneratePayoutBatchesResponse,
  ListAdminPayoutBatchesParams,
  MarkPayoutBatchPaidPayload,
  PayoutBatch,
  PayoutBatchDetail,
} from '../types/wallet.types'

// Admin chốt kỳ đối soát tuần & tạo lệnh chi trả (POST /api/v1/admin/payout-batches/generate)
export async function generateAdminPayoutBatches(
  payload: GeneratePayoutBatchesPayload,
): Promise<GeneratePayoutBatchesResponse> {
  const { data } = await customizeAxios.post<GeneratePayoutBatchesResponse>(
    '/admin/payout-batches/generate',
    payload,
  )
  return data
}

// Admin xem danh sách bảng kê đối soát tuần SOA (GET /api/v1/admin/payout-batches)
export async function getAdminPayoutBatches(
  params: ListAdminPayoutBatchesParams = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<PayoutBatch>> {
  const { data } = await customizeAxios.get<PaginatedResult<PayoutBatch>>(
    '/admin/payout-batches',
    { params, signal },
  )
  return data
}

// Admin xem chi tiết bảng kê SOA (GET /api/v1/admin/payout-batches/:batchId)
export async function getAdminPayoutBatchDetail(
  batchId: string,
  signal?: AbortSignal,
): Promise<PayoutBatchDetail> {
  const { data } = await customizeAxios.get<PayoutBatchDetail>(
    `/admin/payout-batches/${encodeURIComponent(batchId)}`,
    { signal },
  )
  return data
}

// Admin xác nhận đã chuyển khoản UNC kèm bankRef (POST /api/v1/admin/payout-batches/:batchId/mark-paid)
export async function markAdminPayoutBatchPaid(
  batchId: string,
  payload: MarkPayoutBatchPaidPayload,
): Promise<PayoutBatch> {
  const { data } = await customizeAxios.post<PayoutBatch>(
    `/admin/payout-batches/${encodeURIComponent(batchId)}/mark-paid`,
    payload,
  )
  return data
}

// Admin hủy lệnh chưa chuyển khoản & hoàn tiền về ví khả dụng HTX (POST /api/v1/admin/payout-batches/:batchId/cancel)
export async function cancelAdminPayoutBatch(
  batchId: string,
  payload: CancelPayoutBatchPayload,
): Promise<PayoutBatch> {
  const { data } = await customizeAxios.post<PayoutBatch>(
    `/admin/payout-batches/${encodeURIComponent(batchId)}/cancel`,
    payload,
  )
  return data
}

