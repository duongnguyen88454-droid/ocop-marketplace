import { type ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'

import {
  ResponsiveDataTable,
  type ResponsiveColumnMeta,
} from '@/components/data-table'
import { Card } from '@/components/ui/card'
import { formatDateTime } from '@/utils'

import type { PayoutLedgerItem } from '../../../types/wallet.types'
import { formatMoney } from '../../../utils/walletFormat'

// Bảng kê chi tiết từng đơn hàng (gross, hàng, ship, phí sàn, giải ngân) phục vụ Admin đối soát
export function AdminPayoutLedgerTable({
  items,
}: {
  items: PayoutLedgerItem[]
}) {
  const columns = useMemo<ColumnDef<PayoutLedgerItem>[]>(
    () => [
      {
        accessorKey: 'orderCode',
        header: 'Mã đơn',
        meta: { mobileLabel: 'Mã đơn' } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.orderCode ?? row.original.subOrderId.slice(0, 8)}
          </span>
        ),
      },
      {
        accessorKey: 'subtotalAmount',
        header: 'Tiền hàng',
        meta: { mobileLabel: 'Tiền hàng' } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="tabular-nums">
            {formatMoney(row.original.subtotalAmount)}
          </span>
        ),
      },
      {
        accessorKey: 'shippingPool',
        header: 'Phí ship',
        meta: { mobileLabel: 'Phí ship' } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="tabular-nums">
            {formatMoney(row.original.shippingPool)}
          </span>
        ),
      },
      {
        accessorKey: 'platformFee',
        header: 'Phí sàn',
        meta: { mobileLabel: 'Phí sàn' } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="text-muted-foreground tabular-nums">
            {formatMoney(row.original.platformFee)}
          </span>
        ),
      },
      {
        accessorKey: 'releasedAmount',
        header: 'Giải ngân HTX',
        meta: { mobileLabel: 'Giải ngân' } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="font-semibold text-primary tabular-nums">
            {formatMoney(row.original.releasedAmount)}
          </span>
        ),
      },
      {
        accessorKey: 'releasedAt',
        header: 'Ngày giải ngân',
        meta: { mobileLabel: 'Ngày giải ngân' } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.releasedAt
              ? formatDateTime(row.original.releasedAt)
              : '—'}
          </span>
        ),
      },
    ],
    [],
  )

  return (
    <Card className="overflow-hidden p-5 shadow-xs">
      <h2 className="mb-3 text-base font-semibold text-foreground">
        Đơn hàng trong kỳ đối soát ({items.length})
      </h2>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Bảng kê này chưa có dòng sổ cái đính kèm.
        </p>
      ) : (
        <ResponsiveDataTable
          columns={columns}
          data={items}
          getRowId={(item) => item.subOrderId}
        />
      )}
    </Card>
  )
}

