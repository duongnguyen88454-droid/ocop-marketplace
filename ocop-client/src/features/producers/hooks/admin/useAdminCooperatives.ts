import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { usePaginatedFilterState } from '@/hooks'
import { getApiErrorMessage } from '@/utils'

import { getAdminCooperatives } from '../../api/adminCooperativesApi'
import type {
  AdminCooperativesFilter,
  ApprovalStatus,
  CoopApplicationSummary,
} from '../../types/producer.types'
import { useCooperativeDetailDialog } from './useCooperativeDetailDialog'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminCooperativesFilter = {
  keyword: '',
  status: 'PENDING',
}

// Hook quản lý danh sách & bộ lọc trang Duyệt hồ sơ HTX (tách popup chi tiết sang useCooperativeDetailDialog)
export function useAdminCooperatives() {
  const [cooperatives, setCooperatives] = useState<CoopApplicationSummary[]>([])
  const [total, setTotal] = useState(0)

  const paging = usePaginatedFilterState(INITIAL_FILTER)
  const { appliedFilter, page, requestKey, markLoaded } = paging
  const detail = useCooperativeDetailDialog(() => paging.refresh(false))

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
        if (!cancelled) markLoaded(requestKey)
      }
    }

    void fetchCooperatives()
    return () => {
      cancelled = true
    }
  }, [
    appliedFilter.keyword,
    appliedFilter.status,
    markLoaded,
    page,
    requestKey,
  ])

  return {
    paginatedCooperatives: cooperatives,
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
    handleSearch: paging.handleSearch,
    handleResetFilter: paging.handleResetFilter,
    ...detail,
  }
}
