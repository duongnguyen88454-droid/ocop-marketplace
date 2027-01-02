import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import type { MasterOrder, SubOrder } from '@/features/orders/types/order.types'

import { buyerRefreshDelay, useDeliveryRefresh } from '../useDeliveryRefresh'
import { getBuyerOrderDetail } from '../../api/ordersApi'

// Hook quản lý chi tiết 1 Đơn tổng (/orders/:orderId) nối trực tiếp API #17 (GET /api/v1/orders/:orderId)
export function useBuyerOrderDetail(orderId: string | undefined) {
  const [state, setState] = useState<{
    loadedId: string | undefined
    order: MasterOrder | null
  }>({
    loadedId: undefined,
    order: null,
  })

  useEffect(() => {
    if (!orderId) return
    let active = true

    void getBuyerOrderDetail(orderId)
      .then((data) => {
        if (active) setState({ loadedId: orderId, order: data })
      })
      .catch(() => {
        if (active) setState({ loadedId: orderId, order: null })
      })

    return () => {
      active = false
    }
  }, [orderId])

  const isLoading = Boolean(orderId) && state.loadedId !== orderId
  const order = isLoading ? null : state.order

  useDeliveryRefresh(order ? buyerRefreshDelay([order]) : 0, async (signal) => {
    if (!orderId) return
    const data = await getBuyerOrderDetail(orderId, signal)
    if (!signal.aborted) setState({ loadedId: orderId, order: data })
  })

  const updateSubOrder = (
    subOrderId: string,
    updater: (sub: SubOrder) => SubOrder,
  ) => {
    setState((prev) => {
      if (!prev.order) return prev
      return {
        ...prev,
        order: {
          ...prev.order,
          subOrders: (prev.order.subOrders ?? []).map((sub) =>
            sub.id === subOrderId ? updater(sub) : sub,
          ),
        },
      }
    })
  }

  const confirmReceived = (updated: SubOrder) => {
    updateSubOrder(updated.id, () => updated)
  }

  const markProductReviewed = (subOrderId: string, productId: string) => {
    updateSubOrder(subOrderId, (sub) => {
      const current = sub.reviewedProductIds ?? []
      if (current.includes(productId)) return sub
      return {
        ...sub,
        reviewedProductIds: [...current, productId],
      }
    })
  }

  const cancelSubOrder = (
    _orderId: string,
    subOrderId: string,
    reason: string,
  ) => {
    updateSubOrder(subOrderId, (sub) => ({
      ...sub,
      orderStatus: 'CANCELLED',
      rejectReason: reason.trim() || 'Người mua yêu cầu hủy đơn',
    }))
    toast.success(`Đã hủy đơn con ${subOrderId}`)
  }

  return {
    order,
    isLoading,
    confirmReceived,
    markProductReviewed,
    cancelSubOrder,
  }
}
