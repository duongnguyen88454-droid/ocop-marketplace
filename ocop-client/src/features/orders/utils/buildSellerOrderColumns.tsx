import type { ColumnDef } from '@tanstack/react-table'

import type { ResponsiveColumnMeta } from '@/components/data-table'

import { SellerOrderRowActions } from '../components/seller/order-management/SellerOrderRowActions'
import { DeliveryCountdown } from '../components/shared/DeliveryCountdown'
import type { SubOrder } from '../types/order.types'
import {
  formatOrderDate,
  formatPriceVnd,
  SHIPPING_METHOD_LABELS,
  SUB_ORDER_STATUS_META,
} from './orderStatusConfig'

interface SellerOrderColumnsParams {
  processingIds: string[]
  onViewDetail: (order: SubOrder) => void
  onConfirm: (order: SubOrder) => void
  onOpenReject: (order: SubOrder) => void
}

// Khai báo cấu hình 6 cột cho bảng đơn hàng con của HTX
export function buildSellerOrderColumns({
  processingIds,
  onViewDetail,
  onConfirm,
  onOpenReject,
}: SellerOrderColumnsParams): ColumnDef<SubOrder>[] {
  return [
    {
      id: 'orderCode',
      header: 'Mã đơn hàng',
      meta: { headerClassName: 'w-[20%]' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const order = row.original
        return (
          <div className="flex flex-col">
            <span className="font-mono text-sm text-foreground">
              {order.orderCode}
            </span>
            <span className="text-xs text-muted-foreground">
              {order.items.length} mặt hàng
            </span>
          </div>
        )
      },
    },
    {
      id: 'createdAt',
      header: 'Thời gian đặt',
      meta: {
        headerClassName: 'w-[15%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatOrderDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: 'shippingMethod',
      header: 'Vận chuyển',
      meta: {
        headerClassName: 'w-[15%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-foreground">
          {SHIPPING_METHOD_LABELS[row.original.shippingMethod]}
        </span>
      ),
    },
    {
      id: 'total',
      header: 'Giá trị đơn',
      meta: {
        headerClassName: 'w-[15%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const order = row.original
        return (
          <div className="flex flex-col @[48rem]:items-center">
            <span className="text-foreground tabular-nums">
              {formatPriceVnd(order.subTotal + order.shippingFee)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              Ship: {formatPriceVnd(order.shippingFee)}
            </span>
          </div>
        )
      },
    },
    {
      id: 'orderStatus',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const meta = SUB_ORDER_STATUS_META[row.original.orderStatus]
        return (
          <div>
            <span
              className={`inline-flex items-center gap-1.5 text-xs ${meta.textClassName}`}
            >
              <span className={`size-2 rounded-full ${meta.dotClassName}`} />
              <span>{meta.label}</span>
            </span>
            <DeliveryCountdown deadline={row.original.simulatedDeliveryAt} />
          </div>
        )
      },
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-[21%] text-center',
        cellClassName: '@[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <SellerOrderRowActions
          order={row.original}
          isProcessing={processingIds.includes(row.original.id)}
          onViewDetail={onViewDetail}
          onConfirm={onConfirm}
          onOpenReject={onOpenReject}
        />
      ),
    },
  ]
}
