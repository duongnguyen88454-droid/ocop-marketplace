import { useState } from 'react'
import toast from 'react-hot-toast'

import type { MasterOrder, SubOrder } from '@/features/orders/types/order.types'
import { MOCK_BUYER_ORDERS } from '@/mocks'

// Hook quản lý chi tiết 1 Đơn tổng (/orders/:orderId) và các thao tác trên từng Đơn con
export function useBuyerOrderDetail(orderId: string | undefined) {
  const [order, setOrder] = useState<MasterOrder | null>(() => {
    if (!orderId) return null
    return MOCK_BUYER_ORDERS.find((item) => item.id === orderId) ?? null
  })

  const updateSubOrder = (
    subOrderId: string,
    updater: (sub: SubOrder) => SubOrder,
  ) => {
    setOrder((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        subOrders: (prev.subOrders ?? []).map((sub) =>
          sub.id === subOrderId ? updater(sub) : sub,
        ),
      }
    })
  }

  const confirmReceived = (_orderId: string, subOrderId: string) => {
    updateSubOrder(subOrderId, (sub) => ({
      ...sub,
      orderStatus: 'DELIVERED',
      deliveredAt: new Date().toISOString(),
    }))
    toast.success(`Đã xác nhận nhận hàng cho đơn con ${subOrderId}`)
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
    confirmReceived,
    cancelSubOrder,
  }
}

