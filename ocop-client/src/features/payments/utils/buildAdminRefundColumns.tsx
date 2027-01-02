import { CheckCircle2Icon } from 'lucide-react'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/utils'

import { RefundStatusBadge } from '../components/admin/refund-management/RefundStatusBadge'
import type { RefundItem } from '../types/refund.types'
import { formatVnd, REFUND_REASON_LABELS } from '../utils/refundMeta.util'
import type { ColumnDef } from '@tanstack/react-table'

interface BuildAdminRefundColumnsParams {
  onComplete: (refund: RefundItem) => void
}

// Khởi tạo cấu hình cột cho bảng hàng đợi hoàn tiền Admin
export function buildAdminRefundColumns({
  onComplete,
}: BuildAdminRefundColumnsParams): ColumnDef<RefundItem>[] {
  return [
    {
      accessorKey: 'orderCode',
      header: 'Đơn hàng',
      meta: { mobileLabel: 'Đơn hàng' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="font-semibold text-foreground">
            {row.original.orderCode ?? '—'}
          </p>
          <p className="truncate text-xs text-muted-foreground tabular-nums">
            {row.original.orderId.slice(0, 8)}...
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'reasonType',
      header: 'Lý do hoàn tiền',
      meta: { mobileLabel: 'Lý do' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {REFUND_REASON_LABELS[row.original.reasonType]}
        </span>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Số tiền hoàn',
      meta: { mobileLabel: 'Số tiền' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="font-semibold text-primary tabular-nums">
          {formatVnd(row.original.amount)}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Trạng thái',
      meta: { mobileLabel: 'Trạng thái' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => <RefundStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'refundRef',
      header: 'Mã hoàn tiền',
      meta: { mobileLabel: 'Mã hoàn' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="min-w-0 text-xs">
          <p className="font-medium text-foreground">
            {row.original.refundRef ?? '—'}
          </p>
          <p className="text-muted-foreground">
            {formatDateTime(
              row.original.processedAt ?? row.original.createdAt,
            )}
          </p>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: { mobileLabel: 'Thao tác' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const canComplete =
          row.original.status === 'PENDING' ||
          row.original.status === 'PROCESSING'
        if (!canComplete) {
          return (
            <span className="text-xs text-muted-foreground">Đã chốt</span>
          )
        }
        return (
          <Button
            type="button"
            size="sm"
            onClick={() => onComplete(row.original)}
            className="h-8 gap-1.5"
          >
            <CheckCircle2Icon className="size-3.5" />
            <span>Xác nhận hoàn</span>
          </Button>
        )
      },
    },
  ]
}

