import { useEffect, useEffectEvent } from 'react'
import type { MasterOrder } from '../types/order.types'

// Buyer có thể đang xem đơn ngay trước khi HTX xác nhận.
export function buyerRefreshDelay(orders: MasterOrder[]) {
  let delay = 0
  for (const order of orders) {
    for (const sub of order.subOrders ?? []) {
      if (sub.simulatedDeliveryAt) return 2000
      if (
        sub.orderStatus === 'PENDING' &&
        (order.paymentStatus === 'PAID' ||
          order.paymentStatus === 'PARTIALLY_REFUNDED')
      )
        delay = 6000
    }
  }
  return delay
}

// Không tải chồng request hoặc hiện lại skeleton trong lúc đếm ngược.
export function useDeliveryRefresh(
  delay: number,
  reload: (signal: AbortSignal) => Promise<void>,
) {
  const refresh = useEffectEvent(reload)
  useEffect(() => {
    if (!delay) return
    const controller = new AbortController()
    const { signal } = controller
    let timer: number
    async function tick() {
      try {
        if (!document.hidden) await refresh(signal)
      } catch {
        // Giữ dữ liệu đang hiển thị và thử lại chậm hơn khi mất kết nối.
        if (!signal.aborted) timer = window.setTimeout(tick, 6000)
        return
      }
      if (!signal.aborted) timer = window.setTimeout(tick, delay)
    }
    timer = window.setTimeout(tick, delay)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [delay])
}
