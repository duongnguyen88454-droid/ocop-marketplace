import type { ColumnDef } from '@tanstack/react-table'
import { EyeIcon } from 'lucide-react'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/utils'

import {
  DisputeDecisionBadge,
  DisputeStatusBadge,
} from '../components/shared/DisputeStatusBadge'
import type { DisputeItem, DisputeRoleView } from '../types/dispute.types'
import {
  formatDisputeVnd,
  getDisputeSubOrderTotal,
} from '../utils/disputeMeta.util'

interface BuildDisputeColumnsParams {
  role: DisputeRoleView
  onViewDetail: (dispute: DisputeItem) => void
}

// Khởi tạo cột bảng khiếu nại ODR dùng chung cho Admin, Seller HTX và Buyer
export function buildDisputeColumns({
  role,
  onViewDetail,
}: BuildDisputeColumnsParams): ColumnDef<DisputeItem>[] {
  const columns: ColumnDef<DisputeItem>[] = [
    {
      accessorKey: 'subOrder',
      header: 'Đơn hàng & Lý do',
      meta: { mobileLabel: 'Đơn hàng' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="max-w-72 min-w-0 space-y-0.5">
          <p className="font-semibold text-foreground tabular-nums">
            {row.original.subOrder?.orderCode ?? row.original.subOrderId}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {row.original.reason}
          </p>
        </div>
      ),
    },
  ]

  if (role === 'ADMIN' || role === 'BUYER') {
    columns.push({
      id: 'cooperative',
      header: 'Hợp tác xã',
      meta: { mobileLabel: 'HTX' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {row.original.subOrder?.cooperativeName ?? '—'}
        </span>
      ),
    })
  } else {
    columns.push({
      accessorKey: 'batchCode',
      header: 'Mã lô',
      meta: { mobileLabel: 'Mã lô' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-xs font-medium text-foreground tabular-nums">
          {row.original.batchCode ?? 'Không đính kèm'}
        </span>
      ),
    })
  }

  columns.push(
    {
      id: 'orderTotal',
      header: 'Giá trị đơn con',
      meta: { mobileLabel: 'Giá trị' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="font-semibold text-primary tabular-nums">
          {row.original.subOrder
            ? formatDisputeVnd(getDisputeSubOrderTotal(row.original.subOrder))
            : '—'}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Trạng thái',
      meta: { mobileLabel: 'Trạng thái' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <DisputeStatusBadge status={row.original.status} />
          {row.original.decision && (
            <DisputeDecisionBadge decision={row.original.decision} short />
          )}
        </div>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Ngày gửi',
      meta: { mobileLabel: 'Ngày gửi' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: { mobileLabel: 'Thao tác' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewDetail(row.original)}
          className="h-8 gap-1.5"
        >
          <EyeIcon className="size-3.5" />
          <span>
            {role === 'ADMIN' && row.original.status !== 'RESOLVED'
              ? 'Xem & Phân xử'
              : 'Chi tiết'}
          </span>
        </Button>
      ),
    },
  )

  return columns
}
