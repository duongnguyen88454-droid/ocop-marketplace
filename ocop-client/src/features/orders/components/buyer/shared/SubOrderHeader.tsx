import { SnowflakeIcon, StoreIcon, TruckIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { SubOrder } from '@/features/orders/types/order.types'
import { cn } from '@/lib/utils'

import {
  SHIPPING_METHOD_LABELS,
  SUB_ORDER_STATUS_META,
} from '../../../utils/orderStatusConfig'

interface SubOrderHeaderProps {
  subOrder: SubOrder
}

// Đầu thẻ đơn con: liên kết HTX, mã đơn con, phương thức vận chuyển và trạng thái
export function SubOrderHeader({ subOrder }: SubOrderHeaderProps) {
  const statusMeta = SUB_ORDER_STATUS_META[subOrder.orderStatus]
  const isColdRoute = subOrder.shippingMethod === 'CONSOLIDATED_ROUTE'
  const ShippingIcon = isColdRoute ? SnowflakeIcon : TruckIcon

  return (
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
  )
}

