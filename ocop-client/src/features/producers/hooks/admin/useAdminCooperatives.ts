import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import { MOCK_COOPERATIVES } from '../../data/mockCooperatives'
import type {
  AdminCooperativesFilter,
  ApprovalStatus,
  CoopApplicationDetail,
} from '../../types/producer.types'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminCooperativesFilter = {
  keyword: '',
  status: 'ALL',
}

// Hook quản lý toàn bộ state và logic cho trang Duyệt hồ sơ HTX (lọc, phân trang, xem chi tiết, duyệt/từ chối)
export function useAdminCooperatives() {
  const [cooperatives, setCooperatives] = useState<CoopApplicationDetail[]>(MOCK_COOPERATIVES)
  const [filter, setFilter] = useState<AdminCooperativesFilter>(INITIAL_FILTER)
  const [page, setPage] = useState(1)
  const [selectedCoopId, setSelectedCoopId] = useState<string | null>(null)

  // Lọc danh sách HTX theo trạng thái và từ khóa (tên HTX, người đại diện, email) — sau này thay bằng GET /admin/cooperatives
  const filteredCooperatives = useMemo(() => {
    const query = filter.keyword.trim().toLowerCase()

    return cooperatives.filter((coop) => {
      if (filter.status !== 'ALL' && coop.approvalStatus !== filter.status) return false
      if (!query) return true

      return (
        coop.cooperativeName.toLowerCase().includes(query) ||
        coop.fullName.toLowerCase().includes(query) ||
        coop.email.toLowerCase().includes(query)
      )
    })
  }, [cooperatives, filter])

  // Cắt danh sách đã lọc theo trang hiện tại (mỗi trang 8 dòng)
  const paginatedCooperatives = useMemo(() => {
    const start = (page - 1) * PAGE_LIMIT
    return filteredCooperatives.slice(start, start + PAGE_LIMIT)
  }, [filteredCooperatives, page])

  // Tìm chi tiết hồ sơ HTX đang được chọn để hiển thị trong popup — sau này thay bằng GET /admin/cooperatives/{coopId}
  const selectedCooperative = useMemo(
    () => cooperatives.find((coop) => coop.coopId === selectedCoopId) ?? null,
    [cooperatives, selectedCoopId],
  )

  // Cập nhật từ khóa tìm kiếm và đưa bảng về trang 1
  const handleKeywordChange = (keyword: string) => {
    setFilter((prev) => ({ ...prev, keyword }))
    setPage(1)
  }

  // Cập nhật bộ lọc trạng thái (ALL | PENDING | APPROVED | REJECTED) và đưa bảng về trang 1
  const handleStatusChange = (status: ApprovalStatus | 'ALL') => {
    setFilter((prev) => ({ ...prev, status }))
    setPage(1)
  }

  // Xóa toàn bộ bộ lọc về mặc định và đưa bảng về trang 1
  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setPage(1)
  }

  // Mở popup xem chi tiết hồ sơ HTX theo coopId
  const handleOpenDetail = (coopId: string) => {
    setSelectedCoopId(coopId)
  }

  // Đóng popup xem chi tiết hồ sơ HTX
  const handleCloseDetail = () => {
    setSelectedCoopId(null)
  }

  // Duyệt hồ sơ HTX: chuyển sang APPROVED, xóa rejectReason, hiện thông báo và đóng popup — sau này gọi POST /admin/cooperatives/{coopId}/approve
  const handleApprove = (coopId: string) => {
    const target = cooperatives.find((coop) => coop.coopId === coopId)
    if (!target) return

    setCooperatives((prev) =>
      prev.map((coop) =>
        coop.coopId === coopId
          ? { ...coop, approvalStatus: 'APPROVED', rejectReason: null }
          : coop,
      ),
    )
    toast.success(`Đã duyệt hồ sơ ${target.cooperativeName} và kích hoạt tài khoản.`)
    setSelectedCoopId(null)
  }

  // Từ chối hồ sơ HTX: kiểm tra bắt buộc nhập lý do, chuyển sang REJECTED, lưu rejectReason và đóng popup — sau này gọi POST /admin/cooperatives/{coopId}/reject
  const handleReject = (coopId: string, reason: string) => {
    const trimmedReason = reason.trim()
    if (!trimmedReason) {
      toast.error('Vui lòng nhập lý do từ chối.')
      return
    }

    const target = cooperatives.find((coop) => coop.coopId === coopId)
    if (!target) return

    setCooperatives((prev) =>
      prev.map((coop) =>
        coop.coopId === coopId
          ? { ...coop, approvalStatus: 'REJECTED', rejectReason: trimmedReason }
          : coop,
      ),
    )
    toast.success(`Đã từ chối hồ sơ ${target.cooperativeName}.`)
    setSelectedCoopId(null)
  }

  return {
    paginatedCooperatives,
    totalFiltered: filteredCooperatives.length,
    filter,
    page,
    limit: PAGE_LIMIT,
    selectedCooperative,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleResetFilter,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  }
}

