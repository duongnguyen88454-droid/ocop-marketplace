import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  approveCooperative,
  getAdminCooperativeDetail,
  getAdminCooperatives,
  rejectCooperative,
} from '../../api/adminCooperativesApi'
import type {
  AdminCooperativesFilter,
  ApprovalStatus,
  CoopApplicationDetail,
  CoopApplicationSummary,
} from '../../types/producer.types'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminCooperativesFilter = {
  keyword: '',
  status: 'PENDING',
}

// Hook quản lý state và kết nối API thật cho trang Duyệt hồ sơ HTX
export function useAdminCooperatives() {
  const [cooperatives, setCooperatives] = useState<CoopApplicationSummary[]>([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState<AdminCooperativesFilter>(INITIAL_FILTER)
  const [appliedFilter, setAppliedFilter] =
    useState<AdminCooperativesFilter>(INITIAL_FILTER)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState('')

  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCooperative, setSelectedCooperative] =
    useState<CoopApplicationDetail | null>(null)

  const requestKey = JSON.stringify({
    keyword: appliedFilter.keyword,
    status: appliedFilter.status,
    page,
    reloadKey,
  })
  const isLoading = loadedKey !== requestKey

  // Gọi GET /admin/cooperatives khi bấm Tìm kiếm, Xóa lọc hoặc chuyển trang
  useEffect(() => {
    let cancelled = false

    const fetchCooperatives = async () => {
      try {
        const result = await getAdminCooperatives({
          keyword: appliedFilter.keyword || undefined,
          status:
            appliedFilter.status === 'ALL' ? undefined : appliedFilter.status,
          page,
          limit: PAGE_LIMIT,
        })
        if (!cancelled) {
          setCooperatives(result.items)
          setTotal(result.total)
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải danh sách hồ sơ HTX.'),
          )
        }
      } finally {
        if (!cancelled) {
          setLoadedKey(requestKey)
        }
      }
    }

    void fetchCooperatives()
    return () => {
      cancelled = true
    }
  }, [
    appliedFilter.keyword,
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

  // Áp dụng bộ lọc hiện tại và gọi API GET /admin/cooperatives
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

  // Mở popup ngay tại 0ms kèm spinner, rồi gọi GET /admin/cooperatives/:coopId lấy ảnh giấy phép
  const handleOpenDetail = async (coopId: string) => {
    setIsDetailOpen(true)
    setSelectedCooperative(null)
    setIsDetailLoading(true)

    try {
      const detail = await getAdminCooperativeDetail(coopId)
      setSelectedCooperative(detail)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải chi tiết hồ sơ HTX.'))
      setIsDetailOpen(false)
    } finally {
      setIsDetailLoading(false)
    }
  }

  // Đóng popup xem chi tiết hồ sơ HTX (chặn đóng khi đang gửi duyệt/từ chối)
  const handleCloseDetail = () => {
    if (isSubmitting) return
    setIsDetailOpen(false)
    setSelectedCooperative(null)
  }

  // Gọi POST /admin/cooperatives/:coopId/approve để duyệt hồ sơ và kích hoạt tài khoản
  const handleApprove = async (coopId: string) => {
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      const result = await approveCooperative(coopId)
      toast.success(
        `Đã duyệt hồ sơ ${result.cooperativeName} và kích hoạt tài khoản.`,
      )
      setIsDetailOpen(false)
      setSelectedCooperative(null)
      setReloadKey((prev) => prev + 1)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể duyệt hồ sơ HTX.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Gọi POST /admin/cooperatives/:coopId/reject để từ chối hồ sơ kèm lý do bắt buộc
  const handleReject = async (coopId: string, reason: string) => {
    if (isSubmitting) return

    const trimmedReason = reason.trim()
    if (!trimmedReason) {
      toast.error('Vui lòng nhập lý do từ chối.')
      return
    }

    setIsSubmitting(true)

    try {
      const result = await rejectCooperative(coopId, trimmedReason)
      toast.success(`Đã từ chối hồ sơ ${result.cooperativeName}.`)
      setIsDetailOpen(false)
      setSelectedCooperative(null)
      setReloadKey((prev) => prev + 1)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể từ chối hồ sơ HTX.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    paginatedCooperatives: cooperatives,
    totalFiltered: total,
    isLoading,
    isDetailOpen,
    isDetailLoading,
    isSubmitting,
    filter,
    page,
    limit: PAGE_LIMIT,
    selectedCooperative,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleSearch,
    handleResetFilter,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  }
}
