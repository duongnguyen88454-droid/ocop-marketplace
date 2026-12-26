import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { AwardIcon } from 'lucide-react'

import { ApprovalStatusIcon } from '@/components/approval'
import {
  DataTableShell,
  ResponsiveDataTable,
  type ResponsiveColumnMeta,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/utils'

import type { OcopCertificateSummary } from '../../../types/producer.types'

interface CertificateTableProps {
  certificates: OcopCertificateSummary[]
  isLoading: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (certificateId: string) => void
}

// Bảng danh sách chứng nhận OCOP (tự chuyển thành thẻ trên điện thoại)
export function CertificateTable({
  certificates,
  isLoading,
  page,
  limit,
  total,
  onPageChange,
  onViewDetail,
}: CertificateTableProps) {
  const columns = useMemo<ColumnDef<OcopCertificateSummary>[]>(
    () => [
      {
        accessorKey: 'productName',
        header: 'Sản phẩm',
        meta: {
          headerClassName: 'w-[25%]',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="block truncate font-medium text-foreground">
            {row.original.productName}
          </span>
        ),
      },
      {
        accessorKey: 'cooperativeName',
        header: 'Hợp tác xã',
        meta: {
          headerClassName: 'w-[22%]',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => (
          <span className="block truncate text-sm text-muted-foreground">
            {row.original.cooperativeName}
          </span>
        ),
      },
      {
        accessorKey: 'starRating',
        header: 'Hạng sao',
        meta: {
          headerClassName: 'w-[10%] text-center',
          cellClassName: 'text-sm font-medium text-foreground @[48rem]:text-center',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => `${row.original.starRating}/5`,
      },
      {
        accessorKey: 'status',
        header: 'Trạng thái',
        meta: {
          headerClassName: 'w-[15%] text-center',
          cellClassName: '@[48rem]:text-center',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => <ApprovalStatusIcon status={row.original.status} />,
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
            onClick={() => onViewDetail(row.original.id)}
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
      isEmpty={certificates.length === 0}
      loadingText="Đang tải danh sách chứng nhận OCOP..."
      emptyText="Không tìm thấy chứng nhận OCOP phù hợp"
      emptyIcon={<AwardIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="chứng nhận OCOP"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={certificates}
        getRowId={(cert) => cert.id}
      />
    </DataTableShell>
  )
}
