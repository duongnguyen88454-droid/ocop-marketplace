import { AlertCircleIcon } from 'lucide-react'

import type { SubOrder } from '@/features/orders/types/order.types'

import { DeliveryCountdown } from '../../shared/DeliveryCountdown'
import { SubOrderItemRow } from '../../shared/SubOrderItemRow'
import { SubOrderFooter } from './SubOrderFooter'
import { SubOrderHeader } from './SubOrderHeader'
import { SubOrderStepper } from './SubOrderStepper'

interface SubOrderCardProps {
  orderId: string
  subOrder: SubOrder
  onConfirmReceived: (updated: SubOrder) => void
  onProductReviewed: (subOrderId: string, productId: string) => void
  onRequestCancel: (orderId: string, subOrder: SubOrder) => void
}

// Khối đơn con thuộc 1 Hợp tác xã (điều phối Header, Stepper, danh sách sản phẩm và Footer thao tác)
export function SubOrderCard({
  orderId,
  subOrder,
  onConfirmReceived,
  onProductReviewed,
  onRequestCancel,
}: SubOrderCardProps) {
  const itemRows = subOrder.items.map((item) => (
    <SubOrderItemRow
      key={`${subOrder.id}-${item.batchId}-${item.productId}`}
      item={item}
    />
  ))

  return (
    <section className="space-y-3.5 rounded-xl bg-background/80 p-4">
      <SubOrderHeader subOrder={subOrder} />

      <SubOrderStepper status={subOrder.orderStatus} />
      <DeliveryCountdown deadline={subOrder.simulatedDeliveryAt} />

      <ul className="list-none space-y-1">{itemRows}</ul>

      {subOrder.rejectReason && (
        <p className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <AlertCircleIcon className="size-3.5 shrink-0" />
          <span>Lý do hủy: {subOrder.rejectReason}</span>
        </p>
      )}

      <SubOrderFooter
        orderId={orderId}
        subOrder={subOrder}
        onConfirmReceived={onConfirmReceived}
        onProductReviewed={onProductReviewed}
        onRequestCancel={onRequestCancel}
      />
    </section>
  )
}
