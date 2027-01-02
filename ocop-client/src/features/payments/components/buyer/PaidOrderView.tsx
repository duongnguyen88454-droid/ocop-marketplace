import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { trackEvent } from '@/features/analytics'
import { CartStepConfirmed } from '@/features/cart/components/shared'
import { getBuyerOrderDetail } from '@/features/orders/api/ordersApi'
import type { MasterOrder } from '@/features/orders/types/order.types'

export function PaidOrderView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<MasterOrder | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    void getBuyerOrderDetail(orderId)
      .then((result) => {
        if (!active) return
        setOrder(result)
        const key = 'paid:' + orderId
        if (sessionStorage.getItem(key)) return
        sessionStorage.setItem(key, '1')
        trackEvent(
          {
            eventType: 'ORDER_COMPLETE',
            orderId,
            metadata: {
              orderCode: result.orderCode,
              totalAmount: result.totalAmount,
            },
          },
          { immediate: true },
        )
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [orderId])

  return (
    <div className="px-3 py-6">
      {order ? (
        <CartStepConfirmed order={order} />
      ) : failed ? (
        <div className="text-center">
          <p>Thanh toán thành công. Chưa tải được chi tiết đơn hàng.</p>
          <Link className="font-semibold text-primary" to="/orders">
            Xem đơn hàng của tôi
          </Link>
        </div>
      ) : (
        <Skeleton className="mx-auto h-80 max-w-xl" />
      )}
    </div>
  )
}
