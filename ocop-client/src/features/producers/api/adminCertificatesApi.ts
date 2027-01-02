import { customizeAxios } from '@/lib/axios'
import type { ApprovalStatus, PaginatedResult } from '@/utils'

import type {
  OcopCertificateDetail,
  OcopCertificateSummary,
  OcopStarRating,
} from '../types/producer.types'

interface ListCertificatesParams {
  keyword?: string
  starRating?: OcopStarRating
  status?: ApprovalStatus
  page: number
  limit: number
}

interface ApproveCertificateResponse {
  id: string
  productId: string
  status: 'APPROVED'
}

interface RejectCertificateResponse {
  id: string
  productId: string
  status: 'REJECTED'
  rejectReason: string
}

// Lấy danh sách chứng nhận OCOP (bản nhẹ, không kèm ảnh Base64)
const getAdminCertificates = async (
  params: ListCertificatesParams,
): Promise<PaginatedResult<OcopCertificateSummary>> => {
  const { data } = await customizeAxios.get<PaginatedResult<OcopCertificateSummary>>(
    '/admin/certificates',
    { params },
  )
  return data
}

// Lấy chi tiết 1 chứng nhận OCOP kèm ảnh Base64 và lịch sử duyệt
const getAdminCertificateDetail = async (
  certificateId: string,
): Promise<OcopCertificateDetail> => {
  const { data } = await customizeAxios.get<OcopCertificateDetail>(
    `/admin/certificates/${certificateId}`,
  )
  return data
}

// Duyệt chứng nhận OCOP và mở bán sản phẩm
const approveCertificate = async (
  certificateId: string,
): Promise<ApproveCertificateResponse> => {
  const { data } = await customizeAxios.post<ApproveCertificateResponse>(
    `/admin/certificates/${certificateId}/approve`,
  )
  return data
}

// Từ chối chứng nhận OCOP kèm lý do bắt buộc
const rejectCertificate = async (
  certificateId: string,
  reason: string,
): Promise<RejectCertificateResponse> => {
  const { data } = await customizeAxios.post<RejectCertificateResponse>(
    `/admin/certificates/${certificateId}/reject`,
    { reason },
  )
  return data
}

export {
  approveCertificate,
  getAdminCertificateDetail,
  getAdminCertificates,
  rejectCertificate,
}
