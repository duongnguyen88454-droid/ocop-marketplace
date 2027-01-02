import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import type { MasterOrder, SubOrder } from '@/features/orders/types/order.types'
import { getApiErrorMessage } from '@/utils/apiError'

import { buyerRefreshDelay, useDeliveryRefresh } from '../useDeliveryRefresh'
import { cancelBuyerSubOrder, getBuyerOrderDetail } from '../../api/ordersApi'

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

  const cancelSubOrder = async (
    targetOrderId: string,
    subOrderId: string,
    reason: string,
  ) => {
    const trimmedReason = reason.trim()
    try {
      const updated = await cancelBuyerSubOrder(subOrderId, {
        reason: trimmedReason || undefined,
      })
      updateSubOrder(updated.id, () => updated)

      // Tải lại đơn tổng để đồng bộ paymentStatus (FAILED nếu hủy hết đơn chưa trả) & totalAmount
      try {
        const refreshed = await getBuyerOrderDetail(targetOrderId)
        setState({ loadedId: targetOrderId, order: refreshed })
      } catch {
        // Giữ nguyên state đơn con đã cập nhật nếu refetch bị gián đoạn
      }

      const wasPaid =
        state.order?.paymentStatus === 'PAID' ||
        state.order?.paymentStatus === 'PARTIALLY_REFUNDED'
      toast.success(
        wasPaid
          ? 'Đã hủy đơn con, hoàn kho và tạo yêu cầu hoàn tiền'
          : 'Đã hủy đơn con và hoàn trả tồn kho',
      )
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể hủy đơn hàng'))
      throw err
    }
  }

  return {
    order,
    isLoading,
    confirmReceived,
    markProductReviewed,
    cancelSubOrder,
  }
}
