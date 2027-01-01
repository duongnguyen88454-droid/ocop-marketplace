import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import type {
  MasterOrder,
  SubOrder,
  SubOrderStatus,
} from '@/features/orders/types/order.types'

import { getBuyerOrders } from '../../api/ordersApi'

export type BuyerOrderStatusFilter = 'ALL' | SubOrderStatus

const ORDERS_PER_PAGE = 5

// Hook quản lý danh sách đơn hàng tổng & đơn con của Buyer (nối API #16: GET /api/v1/orders)
export function useBuyerOrders() {
  const [orders, setOrders] = useState<MasterOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] =
    useState<BuyerOrderStatusFilter>('ALL')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    let active = true
    void getBuyerOrders({ page: 1, limit: 50 })
      .then((res) => {
        if (active) setOrders(res.items)
      })
      .catch(() => {
        if (active) setOrders([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const statusCounts = useMemo(() => {
    const counts: Record<BuyerOrderStatusFilter, number> = {
      ALL: 0,
      PENDING: 0,
      CONFIRMED: 0,
      SHIPPING: 0,
      DELIVERED: 0,
      CANCELLED: 0,
      RETURNED: 0,
    }

    for (const order of orders) {
      for (const sub of order.subOrders ?? []) {
        counts.ALL += 1
        counts[sub.orderStatus] += 1
      }
    }

    return counts
  }, [orders])

  const filteredOrders = useMemo(() => {
    const normalizedQuery = keyword.trim().toLowerCase()

    return orders
      .map((order) => {
        const matchedSubs = (order.subOrders ?? []).filter((sub) => {
          const matchesStatus =
            statusFilter === 'ALL' || sub.orderStatus === statusFilter
          if (!matchesStatus) return false

          if (!normalizedQuery) return true

          const inOrderCode = (order.orderCode ?? order.id)
            .toLowerCase()
            .includes(normalizedQuery)
          const inSubId = sub.id.toLowerCase().includes(normalizedQuery)
          const inCoop = sub.cooperativeName
            .toLowerCase()
            .includes(normalizedQuery)
          const inItems = sub.items.some(
            (item) =>
              item.productName.toLowerCase().includes(normalizedQuery) ||
              item.batchCode.toLowerCase().includes(normalizedQuery),
          )

          return inOrderCode || inSubId || inCoop || inItems
        })

        if (matchedSubs.length === 0) return null
        return { ...order, subOrders: matchedSubs }
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
  }, [orders, statusFilter, keyword])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE),
  )
  const safePage = Math.min(page, totalPages)

  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * ORDERS_PER_PAGE
    return filteredOrders.slice(start, start + ORDERS_PER_PAGE)
  }, [filteredOrders, safePage])

  const updateSubOrder = (
    orderId: string,
    subOrderId: string,
    updater: (sub: SubOrder) => SubOrder,
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order
        return {
          ...order,
          subOrders: (order.subOrders ?? []).map((sub) =>
            sub.id === subOrderId ? updater(sub) : sub,
          ),
        }
      }),
    )
  }

  const confirmReceived = (orderId: string, subOrderId: string) => {
    updateSubOrder(orderId, subOrderId, (sub) => ({
      ...sub,
      orderStatus: 'DELIVERED',
      deliveredAt: new Date().toISOString(),
    }))
    toast.success(`Đã xác nhận nhận hàng cho đơn con ${subOrderId}`)
  }

  const cancelSubOrder = (
    orderId: string,
    subOrderId: string,
    reason: string,
  ) => {
    updateSubOrder(orderId, subOrderId, (sub) => ({
      ...sub,
      orderStatus: 'CANCELLED',
      rejectReason: reason.trim() || 'Người mua yêu cầu hủy đơn',
    }))
    toast.success(`Đã hủy đơn con ${subOrderId}`)
  }

  const handleStatusChange = (nextStatus: BuyerOrderStatusFilter) => {
    setStatusFilter(nextStatus)
    setPage(1)
  }

  const handleKeywordChange = (nextKeyword: string) => {
    setKeyword(nextKeyword)
    setPage(1)
  }

  return {
    orders: paginatedOrders,
    filteredOrders,
    totalFilteredOrders: filteredOrders.length,
    isLoading,
    statusFilter,
    statusCounts,
    keyword,
    currentPage: safePage,
    totalPages,
    setStatusFilter: handleStatusChange,
    setKeyword: handleKeywordChange,
    setPage,
    confirmReceived,
    cancelSubOrder,
  }
}
