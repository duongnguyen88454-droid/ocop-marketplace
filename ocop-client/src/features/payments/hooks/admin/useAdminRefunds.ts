import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { usePaginatedFilterState } from '@/hooks'
import { getApiErrorMessage } from '@/utils'

import { getAdminRefunds } from '../../api/adminRefundsApi'
import type {
  AdminRefundsFilter,
  RefundItem,
  RefundReasonType,
  RefundStatus,
} from '../../types/refund.types'
import { UUID_V4_REGEX } from '../../utils/refundMeta.util'
import { useCompleteRefundDialog } from './useCompleteRefundDialog'

const PAGE_LIMIT = 10

const INITIAL_FILTER: AdminRefundsFilter = {
  keyword: '',
  status: 'PENDING',
  reasonType: 'ALL',
}

// Hook quản lý danh sách & bộ lọc hàng đợi hoàn tiền Admin
export function useAdminRefunds() {
  const [refunds, setRefunds] = useState<RefundItem[]>([])
  const [total, setTotal] = useState(0)

  const paging = usePaginatedFilterState(INITIAL_FILTER)
  const { appliedFilter, page, requestKey, markLoaded } = paging
  const completeDialog = useCompleteRefundDialog(() => paging.refresh(false))

  const handleSearch = () => {
    const trimmed = paging.filter.keyword.trim()
    if (trimmed && !UUID_V4_REGEX.test(trimmed)) {
      toast.error('Mã đơn tổng (orderId) phải là UUID v4 hợp lệ.')
      return
    }
    paging.handleSearch()
  }

  useEffect(() => {
    const controller = new AbortController()

    const fetchRefunds = async () => {
      try {
        const orderId = appliedFilter.keyword.trim() || undefined
        const result = await getAdminRefunds(
          {
            orderId,
            status:
              appliedFilter.status === 'ALL' ? undefined : appliedFilter.status,
            reasonType:
              appliedFilter.reasonType === 'ALL'
                ? undefined
                : appliedFilter.reasonType,
            page,
            limit: PAGE_LIMIT,
          },
          controller.signal,
        )
        if (!controller.signal.aborted) {
          setRefunds(result.items)
          setTotal(result.total)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          toast.error(
            getApiErrorMessage(err, 'Không thể tải hàng đợi hoàn tiền.'),
          )
        }
      } finally {
        if (!controller.signal.aborted) markLoaded(requestKey)
      }
    }

    void fetchRefunds()
    return () => {
      controller.abort()
    }
  }, [
    appliedFilter.keyword,
    appliedFilter.reasonType,
    appliedFilter.status,
    markLoaded,
    page,
    requestKey,
  ])

  return {
    refunds,
    total,
    isLoading: paging.isLoading,
    filter: paging.filter,
    page: paging.page,
    limit: PAGE_LIMIT,
    setPage: paging.setPage,
    handleKeywordChange: (keyword: string) =>
      paging.setFilterField('keyword', keyword),
    handleStatusChange: (status: RefundStatus | 'ALL') =>
      paging.setFilterField('status', status),
    handleReasonChange: (reasonType: RefundReasonType | 'ALL') =>
      paging.setFilterField('reasonType', reasonType),
    handleSearch,
    handleResetFilter: paging.handleResetFilter,
    completeDialog,
  }
}

