import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { usePaginatedFilterState } from '@/hooks'
import { getApiErrorMessage } from '@/utils'

import { getAdminCertificates } from '../../api/adminCertificatesApi'
import type {
  AdminCertificatesFilter,
  ApprovalStatus,
  OcopCertificateSummary,
  OcopStarRating,
} from '../../types/producer.types'
import { useCertificateDetailDialog } from './useCertificateDetailDialog'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminCertificatesFilter = {
  keyword: '',
  status: 'PENDING',
  starRating: 'ALL',
}

// Hook quản lý danh sách & bộ lọc trang Duyệt chứng nhận OCOP (tách popup chi tiết sang useCertificateDetailDialog)
export function useAdminCertificates() {
  const [certificates, setCertificates] = useState<OcopCertificateSummary[]>([])
  const [total, setTotal] = useState(0)

  const paging = usePaginatedFilterState(INITIAL_FILTER)
  const { appliedFilter, page, requestKey, markLoaded } = paging
  const detail = useCertificateDetailDialog(() => paging.refresh(false))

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
        if (!cancelled) markLoaded(requestKey)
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
    markLoaded,
    page,
    requestKey,
  ])

  return {
    paginatedCertificates: certificates,
    totalFiltered: total,
    isLoading: paging.isLoading,
    filter: paging.filter,
    page: paging.page,
    limit: PAGE_LIMIT,
    setPage: paging.setPage,
    handleKeywordChange: (keyword: string) =>
      paging.setFilterField('keyword', keyword),
    handleStatusChange: (status: ApprovalStatus | 'ALL') =>
      paging.setFilterField('status', status),
    handleStarRatingChange: (starRating: OcopStarRating | 'ALL') =>
      paging.setFilterField('starRating', starRating),
    handleSearch: paging.handleSearch,
    handleResetFilter: paging.handleResetFilter,
    ...detail,
  }
}
