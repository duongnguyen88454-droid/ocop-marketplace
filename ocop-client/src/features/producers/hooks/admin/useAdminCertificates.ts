import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  approveCertificate,
  getAdminCertificateDetail,
  getAdminCertificates,
  rejectCertificate,
} from '../../api/adminCertificatesApi'
import type {
  AdminCertificatesFilter,
  ApprovalStatus,
  OcopCertificateDetail,
  OcopCertificateSummary,
  OcopStarRating,
} from '../../types/producer.types'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminCertificatesFilter = {
  keyword: '',
  status: 'PENDING',
  starRating: 'ALL',
}

// Hook quản lý state và kết nối API thật cho trang Duyệt chứng nhận OCOP
export function useAdminCertificates() {
  const [certificates, setCertificates] = useState<OcopCertificateSummary[]>([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState<AdminCertificatesFilter>(INITIAL_FILTER)
  const [appliedFilter, setAppliedFilter] =
    useState<AdminCertificatesFilter>(INITIAL_FILTER)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState('')

  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCertificate, setSelectedCertificate] =
    useState<OcopCertificateDetail | null>(null)

  const requestKey = JSON.stringify({
    keyword: appliedFilter.keyword,
    starRating: appliedFilter.starRating,
    status: appliedFilter.status,
    page,
    reloadKey,
  })
  const isLoading = loadedKey !== requestKey

  // Gọi GET /admin/certificates khi bấm Tìm kiếm, Xóa lọc hoặc chuyển trang
  useEffect(() => {
    let cancelled = false

    const fetchCertificates = async () => {
      try {
        const result = await getAdminCertificates({
          keyword: appliedFilter.keyword || undefined,
          starRating:
            appliedFilter.starRating === 'ALL'
              ? undefined
              : appliedFilter.starRating,
          status:
            appliedFilter.status === 'ALL' ? undefined : appliedFilter.status,
          page,
          limit: PAGE_LIMIT,
        })
        if (!cancelled) {
          setCertificates(result.items)
          setTotal(result.total)
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải danh sách chứng nhận OCOP.'),
          )
        }
      } finally {
        if (!cancelled) {
          setLoadedKey(requestKey)
        }
      }
    }

    void fetchCertificates()
    return () => {
      cancelled = true
    }
  }, [
    appliedFilter.keyword,
    appliedFilter.starRating,
    appliedFilter.status,
    page,
    reloadKey,
    requestKey,
  ])

  // Cập nhật từ khóa đang nhập (chưa gọi API cho đến khi bấm Tìm kiếm)
  const handleKeywordChange = (keyword: string) => {
    setFilter((prev) => ({ ...prev, keyword }))
  }

  // Cập nhật trạng thái đang chọn (chưa gọi API cho đến khi bấm Tìm kiếm)
  const handleStatusChange = (status: ApprovalStatus | 'ALL') => {
    setFilter((prev) => ({ ...prev, status }))
  }

  // Cập nhật hạng sao đang chọn (chưa gọi API cho đến khi bấm Tìm kiếm)
  const handleStarRatingChange = (starRating: OcopStarRating | 'ALL') => {
    setFilter((prev) => ({ ...prev, starRating }))
  }

  // Áp dụng bộ lọc hiện tại và gọi API GET /admin/certificates
  const handleSearch = () => {
    setAppliedFilter({ ...filter, keyword: filter.keyword.trim() })
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }

  // Xóa toàn bộ bộ lọc về mặc định và gọi lại API từ trang 1
  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setAppliedFilter(INITIAL_FILTER)
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }

  // Mở popup ngay tại 0ms kèm spinner, rồi gọi GET /admin/certificates/:certificateId lấy ảnh chứng nhận
  const handleOpenDetail = async (certificateId: string) => {
    setIsDetailOpen(true)
    setSelectedCertificate(null)
    setIsDetailLoading(true)

    try {
      const detail = await getAdminCertificateDetail(certificateId)
      setSelectedCertificate(detail)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải chi tiết chứng nhận OCOP.'),
      )
      setIsDetailOpen(false)
    } finally {
      setIsDetailLoading(false)
    }
  }

  // Đóng popup xem chi tiết chứng nhận OCOP (chặn đóng khi đang gửi duyệt/từ chối)
  const handleCloseDetail = () => {
    if (isSubmitting) return
    setIsDetailOpen(false)
    setSelectedCertificate(null)
  }

  // Gọi POST /admin/certificates/:certificateId/approve để duyệt chứng nhận và mở bán sản phẩm
  const handleApprove = async (certificateId: string) => {
    if (isSubmitting) return
    setIsSubmitting(true)

    const productName = selectedCertificate?.productName ?? ''

    try {
      await approveCertificate(certificateId)
      toast.success(
        productName
          ? `Đã duyệt chứng nhận OCOP và mở bán sản phẩm "${productName}".`
          : 'Đã duyệt chứng nhận OCOP và mở bán sản phẩm.',
      )
      setIsDetailOpen(false)
      setSelectedCertificate(null)
      setReloadKey((prev) => prev + 1)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể duyệt chứng nhận OCOP.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Gọi POST /admin/certificates/:certificateId/reject để từ chối chứng nhận kèm lý do bắt buộc
  const handleReject = async (certificateId: string, reason: string) => {
    if (isSubmitting) return

    const trimmedReason = reason.trim()
    if (!trimmedReason) {
      toast.error('Vui lòng nhập lý do từ chối.')
      return
    }

    setIsSubmitting(true)
    const productName = selectedCertificate?.productName ?? ''

    try {
      await rejectCertificate(certificateId, trimmedReason)
      toast.success(
        productName
          ? `Đã từ chối chứng nhận OCOP của sản phẩm "${productName}".`
          : 'Đã từ chối chứng nhận OCOP.',
      )
      setIsDetailOpen(false)
      setSelectedCertificate(null)
      setReloadKey((prev) => prev + 1)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể từ chối chứng nhận OCOP.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    paginatedCertificates: certificates,
    totalFiltered: total,
    isLoading,
    isDetailOpen,
    isDetailLoading,
    isSubmitting,
    filter,
    page,
    limit: PAGE_LIMIT,
    selectedCertificate,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleStarRatingChange,
    handleSearch,
    handleResetFilter,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  }
}
