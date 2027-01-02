import type { SubOrder } from '@/features/orders/types/order.types'

import { formatOrderDate, formatPriceVnd } from '../../../utils/orderStatusConfig'
import { SubOrderDeliveredActions } from './SubOrderDeliveredActions'

interface SubOrderFooterProps {
  orderId: string
  subOrder: SubOrder
  onConfirmReceived: (updated: SubOrder) => void
  onProductReviewed: (subOrderId: string, productId: string) => void
  onRequestCancel: (orderId: string, subOrder: SubOrder) => void
}

// Chân thẻ đơn con: thông tin vận đơn/tiền hàng và nút thao tác theo trạng thái
export function SubOrderFooter({
  orderId,
  subOrder,
  onConfirmReceived,
  onProductReviewed,
  onRequestCancel,
}: SubOrderFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
      <div className="space-y-0.5 text-xs text-muted-foreground">
        {subOrder.trackingCode && (
          <p>
            Mã vận đơn:{' '}
            <strong className="font-semibold text-foreground tabular-nums">
              {subOrder.trackingCode}
            </strong>
          </p>
        )}
        {subOrder.deliveredAt && (
          <p>Giao lúc: {formatOrderDate(subOrder.deliveredAt)}</p>
        )}
        <p className="tabular-nums">
          Tiền hàng: {formatPriceVnd(subOrder.subTotal)} · Vận chuyển:{' '}
          {formatPriceVnd(subOrder.shippingFee)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-sm font-bold text-primary tabular-nums">
          {formatPriceVnd(subOrder.subTotal + subOrder.shippingFee)}
        </span>

        {subOrder.orderStatus === 'PENDING' && (
          <button
            type="button"
            onClick={() => onRequestCancel(orderId, subOrder)}
            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-destructive/10 px-3 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/15"
          >
            Hủy đơn
          </button>
        )}

        {subOrder.orderStatus === 'DELIVERED' && (
          <SubOrderDeliveredActions
            subOrder={subOrder}
            onConfirmReceived={onConfirmReceived}
            onProductReviewed={onProductReviewed}
          />
        )}
      </div>
    </div>
  )
}

