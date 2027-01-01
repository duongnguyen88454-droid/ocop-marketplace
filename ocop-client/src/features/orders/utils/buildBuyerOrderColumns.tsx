import type { ColumnDef } from '@tanstack/react-table'
import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  DataTableColumnHeader,
  type ResponsiveColumnMeta,
} from '@/components/data-table'
import type { MasterOrder } from '@/features/orders/types/order.types'
import { DeliveryCountdown } from '../components/shared/DeliveryCountdown'
import { cn } from '@/lib/utils'

import {
  formatPriceVnd,
  formatShortDate,
  getMasterOrderPrimaryStatus,
  PAYMENT_STATUS_META,
  SUB_ORDER_STATUS_META,
} from './orderStatusConfig'

// Định nghĩa 5 cột chuẩn tablecn (có sắp xếp + ẩn/hiện cột) cho bảng Đơn hàng của Buyer
export const buyerOrderColumns: ColumnDef<MasterOrder>[] = [
  {
    accessorKey: 'id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Mã đơn hàng" />
    ),
    meta: {
      headerClassName: 'w-[26%]',
      cellClassName: '@[48rem]:whitespace-normal',
      mobileLabel: 'Mã đơn hàng',
    } satisfies ResponsiveColumnMeta,
    cell: ({ row }) => {
      const order = row.original
      const coopCount = order.subOrders?.length ?? 0

      return (
        <div className="flex max-w-[200px] flex-col gap-0.5">
          <Link
            to={`/orders/${order.id}`}
            className="break-words font-semibold leading-snug text-foreground tabular-nums transition-colors hover:text-primary"
          >
            #{order.id}
          </Link>
          <span className="text-xs text-muted-foreground">{coopCount} HTX</span>
        </div>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Ngày đặt" />
    ),
    meta: {
      headerClassName: 'w-[16%]',
      mobileLabel: 'Ngày đặt',
    } satisfies ResponsiveColumnMeta,
    cell: ({ row }) => (
      <span className="text-sm text-foreground tabular-nums">
        {formatShortDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    accessorKey: 'totalAmount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tổng tiền" />
    ),
    meta: {
      headerClassName: 'w-[18%]',
      mobileLabel: 'Tổng tiền',
    } satisfies ResponsiveColumnMeta,
    cell: ({ row }) => (
      <span className="text-sm font-bold text-primary tabular-nums">
        {formatPriceVnd(row.original.totalAmount)}
      </span>
    ),
  },
  {
    id: 'status',
    accessorFn: (row) =>
      getMasterOrderPrimaryStatus(
        (row.subOrders ?? []).map((s) => s.orderStatus),
      ),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Trạng thái" />
    ),
    meta: {
      headerClassName: 'w-[24%]',
      mobileLabel: 'Trạng thái',
    } satisfies ResponsiveColumnMeta,
    cell: ({ row }) => {
      const order = row.original
      const primaryStatus = getMasterOrderPrimaryStatus(
        (order.subOrders ?? []).map((s) => s.orderStatus),
      )
      const statusMeta = SUB_ORDER_STATUS_META[primaryStatus]
      const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus]
      const timers = order.subOrders
        ?.filter((sub) => sub.simulatedDeliveryAt)
        .map((sub) => (
          <div key={sub.id} className="text-xs">
            {order.subOrders &&
              order.subOrders.length > 1 &&
              sub.cooperativeName}
            <DeliveryCountdown deadline={sub.simulatedDeliveryAt} />
          </div>
        ))

      return (
        <div className="space-y-0.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <span
              className={cn(
                'size-2 shrink-0 rounded-full',
                statusMeta.dotClassName,
              )}
            />
            <span className={statusMeta.textClassName}>{statusMeta.label}</span>
          </p>
          <p className={cn('text-[11px]', paymentMeta.textClassName)}>
            {paymentMeta.label}
          </p>
          {timers}
        </div>
      )
    },
  },
  {
    id: 'actions',
    enableSorting: false,
    enableHiding: false,
    header: () => <span className="block text-right">Xem chi tiết</span>,
    meta: {
      headerClassName: 'w-[16%] text-right',
      cellClassName: '@[48rem]:text-right',
      mobileLabel: 'Thao tác',
    } satisfies ResponsiveColumnMeta,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <Link
          to={`/orders/${row.original.id}`}
          className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-muted/75 px-3 text-xs font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <span>Xem chi tiết</span>
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>
    ),
  },
]
