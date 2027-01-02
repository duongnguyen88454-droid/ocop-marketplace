import type { ColumnDef } from '@tanstack/react-table'
import { EyeIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { formatDate } from '@/utils'

import { PayoutStatusBadge } from '../components/shared/PayoutStatusBadge'
import type { PayoutBatch } from '../types/wallet.types'
import { formatMoney, maskAccount } from '../utils/walletFormat'

// Khởi tạo cấu hình cột cho bảng kê đối soát tuần SOA phía Admin
export function buildAdminPayoutColumns(): ColumnDef<PayoutBatch>[] {
  return [
    {
      accessorKey: 'statementCode',
      header: 'Mã bảng kê',
      meta: { mobileLabel: 'Mã bảng kê' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="font-semibold text-foreground">
            {row.original.statementCode}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatDate(row.original.periodStart)} –{' '}
            {formatDate(row.original.periodEnd)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'cooperativeName',
      header: 'Hợp tác xã',
      meta: { mobileLabel: 'HTX' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">
            {row.original.cooperativeName ?? '—'}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {row.original.bankSnapshot.bankName} ·{' '}
            {maskAccount(row.original.bankSnapshot.bankAccountNumber)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'totalAmount',
      header: 'Tổng chi trả',
      meta: { mobileLabel: 'Tổng tiền' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="font-semibold text-primary tabular-nums">
          {formatMoney(row.original.totalAmount)}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Trạng thái',
      meta: { mobileLabel: 'Trạng thái' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => <PayoutStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'bankRef',
      header: 'Mã UNC',
      meta: { mobileLabel: 'Mã UNC' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.bankRef ?? '—'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: { mobileLabel: 'Thao tác' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <Link
          to={`/admin/payout-batches/${row.original.id}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
        >
          <EyeIcon className="size-3.5" />
          <span>Chi tiết</span>
        </Link>
      ),
    },
  ]
}

