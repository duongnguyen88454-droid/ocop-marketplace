import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { usePaginatedFilterState } from '@/hooks'
import { getApiErrorMessage } from '@/utils'

import { getAdminPayoutBatches } from '../../api/adminPayoutsApi'
import type {
  AdminPayoutBatchesFilter,
  PayoutBatch,
} from '../../types/wallet.types'
import { UUID_V4_REGEX } from '../../utils/adminPayout.util'
import { useGeneratePayoutBatches } from './useGeneratePayoutBatches'

const PAGE_LIMIT = 10

const INITIAL_FILTER: AdminPayoutBatchesFilter = {
  keyword: '',
  status: 'ALL',
}

// Hook quản lý danh sách & bộ lọc bảng kê đối soát tuần SOA phía Admin
export function useAdminPayoutBatches() {
  const [batches, setBatches] = useState<PayoutBatch[]>([])
  const [total, setTotal] = useState(0)

  const paging = usePaginatedFilterState(INITIAL_FILTER)
  const { appliedFilter, page, requestKey, markLoaded } = paging
  const generateDialog = useGeneratePayoutBatches(() => paging.refresh(true))

  const handleSearch = () => {
    const trimmed = paging.filter.keyword.trim()
    if (trimmed && !UUID_V4_REGEX.test(trimmed)) {
      toast.error('Mã HTX (coopId) phải là UUID v4 hợp lệ.')
      return
    }
    paging.handleSearch()
  }

  useEffect(() => {
    const controller = new AbortController()

    const fetchBatches = async () => {
      try {
        const coopId = appliedFilter.keyword.trim() || undefined
        const result = await getAdminPayoutBatches(
          {
            coopId,
            status:
              appliedFilter.status === 'ALL' ? undefined : appliedFilter.status,
            page,
            limit: PAGE_LIMIT,
          },
          controller.signal,
        )
        if (!controller.signal.aborted) {
          setBatches(result.items)
          setTotal(result.total)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          toast.error(
            getApiErrorMessage(err, 'Không thể tải danh sách bảng kê chi trả.'),
          )
        }
      } finally {
        if (!controller.signal.aborted) markLoaded(requestKey)
      }
    }

    void fetchBatches()
    return () => {
      controller.abort()
    }
  }, [appliedFilter.keyword, appliedFilter.status, markLoaded, page, requestKey])

  return {
    batches,
    total,
    isLoading: paging.isLoading,
    filter: paging.filter,
    page: paging.page,
    limit: PAGE_LIMIT,
    setPage: paging.setPage,
    handleKeywordChange: (keyword: string) =>
      paging.setFilterField('keyword', keyword),
    handleStatusChange: (status: PayoutBatch['status'] | 'ALL') =>
      paging.setFilterField('status', status),
    handleSearch,
    handleResetFilter: paging.handleResetFilter,
    generateDialog,
  }
}

