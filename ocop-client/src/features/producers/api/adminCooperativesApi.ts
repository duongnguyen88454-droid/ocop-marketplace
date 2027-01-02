import { customizeAxios } from '@/lib/axios'
import type { ApprovalStatus, PaginatedResult } from '@/utils'

import type {
  CoopApplicationDetail,
  CoopApplicationSummary,
} from '../types/producer.types'

interface ListCooperativesParams {
  keyword?: string
  status?: ApprovalStatus
  page: number
  limit: number
}

interface ApproveCooperativeResponse {
  coopId: string
  userId: string
  cooperativeName: string
  approvalStatus: 'APPROVED'
  accountStatus: 'ACTIVE'
}

interface RejectCooperativeResponse {
  coopId: string
  userId: string
  cooperativeName: string
  approvalStatus: 'REJECTED'
  rejectReason: string
}

// Lấy danh sách hồ sơ HTX
const getAdminCooperatives = async (
  params: ListCooperativesParams,
): Promise<PaginatedResult<CoopApplicationSummary>> => {
  const { data } = await customizeAxios.get<PaginatedResult<CoopApplicationSummary>>(
    '/admin/cooperatives',
    { params },
  )
  return data
}

// Lấy chi tiết 1 hồ sơ HTX kèm ảnh giấy phép kinh doanh Base64
const getAdminCooperativeDetail = async (
  coopId: string,
): Promise<CoopApplicationDetail> => {
  const { data } = await customizeAxios.get<CoopApplicationDetail>(
    `/admin/cooperatives/${coopId}`,
  )
  return data
}

// Duyệt hồ sơ HTX và kích hoạt tài khoản
const approveCooperative = async (
  coopId: string,
): Promise<ApproveCooperativeResponse> => {
  const { data } = await customizeAxios.post<ApproveCooperativeResponse>(
    `/admin/cooperatives/${coopId}/approve`,
  )
  return data
}

// Từ chối hồ sơ HTX kèm lý do bắt buộc
const rejectCooperative = async (
  coopId: string,
  reason: string,
): Promise<RejectCooperativeResponse> => {
  const { data } = await customizeAxios.post<RejectCooperativeResponse>(
    `/admin/cooperatives/${coopId}/reject`,
    { reason },
  )
  return data
}

export {
  approveCooperative,
  getAdminCooperativeDetail,
  getAdminCooperatives,
  rejectCooperative,
}
