import {
  AlertCircleIcon,
  CheckCircle2Icon,
  SnowflakeIcon,
  StoreIcon,
  TruckIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { OpenDisputeDialog } from '@/features/disputes'
import type { SubOrder } from '@/features/orders/types/order.types'
import { cn } from '@/lib/utils'

import {
  formatOrderDate,
  formatPriceVnd,
  SHIPPING_METHOD_LABELS,
  SUB_ORDER_STATUS_META,
} from '../../../utils/orderStatusConfig'
import { SubOrderItemRow } from '../../shared/SubOrderItemRow'
import { DeliveryCountdown } from '../../shared/DeliveryCountdown'
import { ConfirmReceiptDialog } from './ConfirmReceiptDialog'
import { SubOrderStepper } from './SubOrderStepper'

interface SubOrderCardProps {
  orderId: string
  subOrder: SubOrder
  onConfirmReceived: (updated: SubOrder) => void
  onRequestCancel: (orderId: string, subOrder: SubOrder) => void
}

// Khối đơn con thuộc 1 Hợp tác xã (tách bằng nền trắng ngà nhẹ, bỏ viền thừa & badge bo tròn)
export function SubOrderCard({
  orderId,
  subOrder,
  onConfirmReceived,
  onRequestCancel,
}: SubOrderCardProps) {
  const batchCodes = subOrder.items.map((item) => item.batchCode)
  const statusMeta = SUB_ORDER_STATUS_META[subOrder.orderStatus]
  const isColdRoute = subOrder.shippingMethod === 'CONSOLIDATED_ROUTE'
  const ShippingIcon = isColdRoute ? SnowflakeIcon : TruckIcon

  const itemRows = subOrder.items.map((item) => (
    <SubOrderItemRow key={`${subOrder.id}-${item.productId}`} item={item} />
  ))

  return (
    <section className="space-y-3.5 rounded-xl bg-background/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Link
            to={`/cooperatives/${subOrder.coopId}`}
            className="inline-flex min-w-0 items-center gap-1.5 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            <StoreIcon className="size-4 shrink-0 text-primary" />
            <span className="truncate">{subOrder.cooperativeName}</span>
          </Link>
          <span className="text-xs text-muted-foreground tabular-nums">
            · {subOrder.id}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <ShippingIcon className="size-3.5 shrink-0" />
            <span>{SHIPPING_METHOD_LABELS[subOrder.shippingMethod]}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span
              className={cn(
                'size-2 shrink-0 rounded-full',
                statusMeta.dotClassName,
              )}
            />
            <span className={statusMeta.textClassName}>{statusMeta.label}</span>
          </span>
        </div>
      </div>

      <SubOrderStepper status={subOrder.orderStatus} />
      <DeliveryCountdown deadline={subOrder.simulatedDeliveryAt} />

      <ul className="list-none space-y-1">{itemRows}</ul>

      {subOrder.rejectReason && (
        <p className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <AlertCircleIcon className="size-3.5 shrink-0" />
          <span>Lý do hủy: {subOrder.rejectReason}</span>
        </p>
      )}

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

          {subOrder.orderStatus === 'DELIVERED' &&
            (subOrder.buyerConfirmedAt ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                <CheckCircle2Icon className="size-4" /> Đã xác nhận nhận hàng
              </span>
            ) : (
              <>
                <OpenDisputeDialog
                  subOrderId={subOrder.id}
                  orderCode={subOrder.orderCode}
                  batchCodes={batchCodes}
                />
                <ConfirmReceiptDialog
                  order={subOrder}
                  onConfirmed={onConfirmReceived}
                />
              </>
            ))}
        </div>
      </div>
    </section>
  )
}
