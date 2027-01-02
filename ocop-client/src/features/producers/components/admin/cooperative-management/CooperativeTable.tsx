import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { Building2Icon } from 'lucide-react'

import {
  DataTableShell,
  ResponsiveDataTable,
  type ResponsiveColumnMeta,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { APPROVAL_STATUS_LABELS, formatDate } from '@/utils'

import type { CoopApplicationSummary } from '../../../types/producer.types'

interface CooperativeTableProps {
  cooperatives: CoopApplicationSummary[]
  isLoading: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (coopId: string) => void
}

// Bảng danh sách hồ sơ hợp tác xã (tự chuyển thành thẻ trên điện thoại)
export function CooperativeTable({
  cooperatives,
  isLoading,
  page,
  limit,
  total,
  onPageChange,
  onViewDetail,
}: CooperativeTableProps) {
  const columns = useMemo<ColumnDef<CoopApplicationSummary>[]>(
    () => [
      {
        accessorKey: 'cooperativeName',
        header: 'Tên hợp tác xã',
        meta: {
          headerClassName: 'w-[57%]',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="block truncate font-medium text-foreground">
            {row.original.cooperativeName}
          </span>
        ),
      },
      {
        accessorKey: 'approvalStatus',
        header: 'Trạng thái',
        meta: {
          headerClassName: 'w-[15%]',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <p>{APPROVAL_STATUS_LABELS[row.original.approvalStatus]}</p>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Ngày gửi',
        meta: {
          headerClassName: 'w-[13%]',
          cellClassName: 'text-sm text-muted-foreground',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: 'actions',
        header: 'Thao tác',
        meta: {
          headerClassName: 'w-[15%] text-center',
          cellClassName: '@[48rem]:text-center',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onViewDetail(row.original.coopId)}
            className="w-28 justify-center"
          >
            Xem chi tiết
          </Button>
        ),
      },
    ],
    [onViewDetail],
  )

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={cooperatives.length === 0}
      loadingText="Đang tải danh sách hồ sơ HTX..."
      emptyText="Không tìm thấy hồ sơ hợp tác xã phù hợp"
      emptyIcon={<Building2Icon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="hồ sơ HTX"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={cooperatives}
        getRowId={(coop) => coop.coopId}
      />
    </DataTableShell>
  )
}
