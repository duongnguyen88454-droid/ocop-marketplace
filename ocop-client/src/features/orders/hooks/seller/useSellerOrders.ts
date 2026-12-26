import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  confirmHtxSubOrder,
  getHtxSubOrders,
  rejectHtxSubOrder,
} from '../../api/ordersApi'
import type {
  SellerOrdersFilter,
  SubOrder,
  SubOrderStatus,
} from '../../types/order.types'

const INITIAL_FILTER: SellerOrdersFilter = {
  keyword: '',
  status: 'ALL',
}

const DEFAULT_LIMIT = 10

// Hook quản lý danh sách đơn hàng con và thao tác xác nhận / từ chối của HTX
export function useSellerOrders() {
  const [orders, setOrders] = useState<SubOrder[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [processingIds, setProcessingIds] = useState<string[]>([])
  const [filter, setFilter] = useState<SellerOrdersFilter>(INITIAL_FILTER)
  const [appliedFilter, setAppliedFilter] =
    useState<SellerOrdersFilter>(INITIAL_FILTER)
  const [reloadKey, setReloadKey] = useState(0)

  const refreshList = useCallback(() => {
    setReloadKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    const fetchOrders = async () => {
      setIsLoading(true)
      try {
        const res = await getHtxSubOrders({
          keyword: appliedFilter.keyword.trim() || undefined,
          status:
            appliedFilter.status === 'ALL' ? undefined : appliedFilter.status,
          page,
          limit: DEFAULT_LIMIT,
        })
        if (!active) return
        setOrders(res.items)
        setTotal(res.total)
      } catch (err) {
        if (!active) return
        toast.error(
          getApiErrorMessage(err, 'Không thể tải danh sách đơn hàng của HTX'),
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchOrders()
    return () => {
      active = false
    }
  }, [appliedFilter, page, reloadKey])

  const handleKeywordChange = (keyword: string) =>
    setFilter((prev) => ({ ...prev, keyword }))

  const handleStatusChange = (
    status: Exclude<SubOrderStatus, 'RETURNED'> | 'ALL',
  ) => {
    const next = { ...filter, status }
    setFilter(next)
    setAppliedFilter(next)
    setPage(1)
  }

  const handleSearch = () => {
    setAppliedFilter(filter)
    setPage(1)
  }

  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setAppliedFilter(INITIAL_FILTER)
    setPage(1)
  }

  const handleConfirmOrder = async (subOrderId: string) => {
    setProcessingIds((prev) => [...prev, subOrderId])
    try {
      await confirmHtxSubOrder(subOrderId)
      toast.success('Đã xác nhận đơn hàng')
      refreshList()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể xác nhận đơn hàng'))
    } finally {
      setProcessingIds((prev) => prev.filter((id) => id !== subOrderId))
    }
  }

  const handleRejectOrder = async (subOrderId: string, reason: string) => {
    setProcessingIds((prev) => [...prev, subOrderId])
    try {
      await rejectHtxSubOrder(subOrderId, { reason })
      toast.success('Đã từ chối đơn hàng và hoàn tồn kho FEFO')
      refreshList()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể từ chối đơn hàng'))
      throw err
    } finally {
      setProcessingIds((prev) => prev.filter((id) => id !== subOrderId))
    }
  }

  return {
    orders,
    total,
    page,
    limit: DEFAULT_LIMIT,
    isLoading,
    processingIds,
    filter,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleSearch,
    handleResetFilter,
    handleConfirmOrder,
    handleRejectOrder,
  }
}

