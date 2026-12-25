import { QrCodeIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { SubOrderItem } from '@/features/orders/types/order.types'

import { formatPriceVnd } from '../../../utils/orderStatusConfig'

interface SubOrderItemRowProps {
  item: SubOrderItem
}

// Một dòng sản phẩm trong đơn con kèm mã lô FEFO để truy xuất nguồn gốc
export function SubOrderItemRow({ item }: SubOrderItemRowProps) {
  return (
    <li className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1 space-y-1">
        <Link
          to={`/products/${item.productId}`}
          className="line-clamp-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
        >
          {item.productName}
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {formatPriceVnd(item.unitPrice)} × {item.quantity} SP
          </span>
          <span>·</span>
          <Link
            to={`/trace/${item.batchCode}`}
            className="inline-flex items-center gap-1 rounded-md bg-primary-light/70 px-2 py-0.5 font-medium text-primary transition-colors hover:bg-primary-light"
          >
            <QrCodeIcon className="size-3 shrink-0" />
            <span className="tabular-nums">{item.batchCode}</span>
          </Link>
        </div>
      </div>

      <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
        {formatPriceVnd(item.lineTotal)}
      </span>
    </li>
  )
}

