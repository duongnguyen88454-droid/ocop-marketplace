import type { ColumnDef } from '@tanstack/react-table'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'

import { BatchRowActions } from '../components/seller/batch-management/BatchRowActions'
import type { ProductBatch } from '../types/batch.types'
import { BATCH_STATUS_META, formatVnDate } from './batchStatus'

interface ProductBatchColumnsParams {
  confirmDeleteId: string | null
  isMutating: boolean
  onOpenQr: (batch: ProductBatch) => void
  onOpenEdit: (batch: ProductBatch) => void
  onRequestDelete: (batchId: string) => void
  onCancelDelete: () => void
  onConfirmDelete: (batchId: string) => Promise<void>
}

// Khai báo cấu hình cột cho bảng danh sách lô hàng chi tiết
export function buildProductBatchColumns({
  confirmDeleteId,
  isMutating,
  onOpenQr,
  onOpenEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: ProductBatchColumnsParams): ColumnDef<ProductBatch>[] {
  return [
      {
      id: 'batchCode',
      header: 'Mã lô hàng',
      meta: { headerClassName: 'w-[24%]' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-mono text-sm text-foreground">
            {row.original.batchCode}
          </span>
          <span className="text-xs text-muted-foreground">
            Tạo ngày {formatVnDate(row.original.createdAt)}
          </span>
        </div>
      ),
    },
    {
      id: 'dates',
      header: 'NSX — Hạn sử dụng',
      meta: {
        headerClassName: 'w-[22%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-foreground">
          {formatVnDate(row.original.originDate)} →{' '}
          {formatVnDate(row.original.expiryDate)}
        </span>
      ),
    },
    {
      id: 'quantity',
      header: 'Tồn kho / Ban đầu',
      meta: {
        headerClassName: 'w-[16%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span>
          <span className="text-foreground">
            {row.original.remainingQty.toLocaleString('vi-VN')}
          </span>
          <span className="text-muted-foreground">
            {' '}
            / {row.original.initialQty.toLocaleString('vi-VN')} SP
          </span>
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: '@[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const meta = BATCH_STATUS_META[row.original.status]
        return (
          <Badge variant="outline" className={meta.badgeClassName}>
            {meta.label}
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-[24%] text-center',
        cellClassName: '@[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <BatchRowActions
          batch={row.original}
          isConfirming={confirmDeleteId === row.original.id}
          isMutating={isMutating}
          onOpenQr={onOpenQr}
          onOpenEdit={onOpenEdit}
          onRequestDelete={onRequestDelete}
          onCancelDelete={onCancelDelete}
          onConfirmDelete={onConfirmDelete}
        />
      ),
    },
  ]
}

