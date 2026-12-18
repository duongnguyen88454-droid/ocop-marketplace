import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import { MOCK_CERTIFICATES } from '../../data/mockCertificates'
import type {
  AdminCertificatesFilter,
  ApprovalStatus,
  OcopCertificateDetail,
  OcopStarRating,
} from '../../types/producer.types'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminCertificatesFilter = {
  keyword: '',
  status: 'ALL',
  starRating: 'ALL',
}

export function useAdminCertificates() {
  const [certificates, setCertificates] = useState<OcopCertificateDetail[]>(MOCK_CERTIFICATES)
  const [filter, setFilter] = useState<AdminCertificatesFilter>(INITIAL_FILTER)
  const [page, setPage] = useState(1)
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null)

  const filteredCertificates = useMemo(() => {
    const query = filter.keyword.trim().toLowerCase()

    return certificates.filter((cert) => {
      if (filter.status !== 'ALL' && cert.status !== filter.status) return false
      if (filter.starRating !== 'ALL' && cert.starRating !== filter.starRating) return false
      if (!query) return true

      return (
        cert.productName.toLowerCase().includes(query) ||
        cert.cooperativeName.toLowerCase().includes(query) ||
        cert.decisionNumber.toLowerCase().includes(query)
      )
    })
  }, [certificates, filter])

  const paginatedCertificates = useMemo(() => {
    const start = (page - 1) * PAGE_LIMIT
    return filteredCertificates.slice(start, start + PAGE_LIMIT)
  }, [filteredCertificates, page])

  const selectedCertificate = useMemo(
    () => certificates.find((cert) => cert.id === selectedCertId) ?? null,
    [certificates, selectedCertId],
  )

  const handleKeywordChange = (keyword: string) => {
    setFilter((prev) => ({ ...prev, keyword }))
    setPage(1)
  }

  const handleStatusChange = (status: ApprovalStatus | 'ALL') => {
    setFilter((prev) => ({ ...prev, status }))
    setPage(1)
  }

  const handleStarRatingChange = (starRating: OcopStarRating | 'ALL') => {
    setFilter((prev) => ({ ...prev, starRating }))
    setPage(1)
  }

  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setPage(1)
  }

  const handleOpenDetail = (certificateId: string) => {
    setSelectedCertId(certificateId)
  }

  const handleCloseDetail = () => {
    setSelectedCertId(null)
  }

  const handleApprove = (certificateId: string) => {
    const target = certificates.find((cert) => cert.id === certificateId)
    if (!target) return

    setCertificates((prev) =>
      prev.map((cert) =>
        cert.id === certificateId
          ? {
              ...cert,
              status: 'APPROVED',
              rejectReason: null,
              reviewedByName: 'Admin hiện tại',
              reviewedAt: new Date().toISOString(),
            }
          : cert,
      ),
    )
    toast.success(`Đã duyệt chứng nhận OCOP và mở bán sản phẩm "${target.productName}".`)
    setSelectedCertId(null)
  }

  const handleReject = (certificateId: string, reason: string) => {
    const trimmedReason = reason.trim()
    if (!trimmedReason) {
      toast.error('Vui lòng nhập lý do từ chối.')
      return
    }

    const target = certificates.find((cert) => cert.id === certificateId)
    if (!target) return

    setCertificates((prev) =>
      prev.map((cert) =>
        cert.id === certificateId
          ? {
              ...cert,
              status: 'REJECTED',
              rejectReason: trimmedReason,
              reviewedByName: 'Admin hiện tại',
              reviewedAt: new Date().toISOString(),
            }
          : cert,
      ),
    )
    toast.success(`Đã từ chối chứng nhận OCOP của sản phẩm "${target.productName}".`)
    setSelectedCertId(null)
  }

  return {
    paginatedCertificates,
    totalFiltered: filteredCertificates.length,
    filter,
    page,
    limit: PAGE_LIMIT,
    selectedCertificate,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleStarRatingChange,
    handleResetFilter,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  }
}

