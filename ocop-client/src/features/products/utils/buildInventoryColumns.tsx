import type { ColumnDef } from '@tanstack/react-table'
import { PlusIcon } from 'lucide-react'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import type { ProductInventorySummary } from '../types/batch.types'
import { formatVnDate, INVENTORY_STATUS_META } from '../utils/batchStatus'

interface BuildInventoryColumnsParams {
  onOpenBatches: (product: ProductInventorySummary) => void
  onOpenCreateBatch: (product: ProductInventorySummary) => void
}

// Khai báo cấu hình cột cho bảng Tổng quan tồn kho theo sản phẩm (FEFO)
export function buildInventoryColumns({
  onOpenBatches,
  onOpenCreateBatch,
}: BuildInventoryColumnsParams): ColumnDef<ProductInventorySummary>[] {
  return [
    {
      id: 'productName',
      header: 'Sản phẩm',
      meta: { headerClassName: 'w-[28%]' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-foreground">{item.productName}</span>
            <span className="text-xs text-muted-foreground">
              {item.isActive ? 'Đang mở bán' : 'Đang tạm ẩn'}
            </span>
          </div>
        )
      },
    },
    {
      id: 'totalRemainingQty',
      header: 'Tổng tồn kho',
      meta: {
        headerClassName: 'w-[12%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-foreground">
          {row.original.totalRemainingQty.toLocaleString('vi-VN')} SP
        </span>
      ),
    },
    {
      id: 'batches',
      header: 'Số lô khả dụng',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex flex-col @[48rem]:items-center">
            <span className="text-foreground">{item.activeBatchCount} lô</span>
            {item.expiringSoonBatchCount > 0 && (
              <span className="text-xs text-amber-600">
                {item.expiringSoonBatchCount} lô sắp hết hạn
              </span>
            )}
          </div>
        )
      },
    },
    {
      id: 'nearestExpiryDate',
      header: 'HSD gần nhất (FEFO)',
      meta: {
        headerClassName: 'w-[15%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatVnDate(row.original.nearestExpiryDate)}
        </span>
      ),
    },
    {
      id: 'inventoryStatus',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[13%] text-center',
        cellClassName: '@[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const meta = INVENTORY_STATUS_META[row.original.inventoryStatus]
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
        headerClassName: 'w-[18%] text-center',
        cellClassName: '@[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex items-center justify-end gap-1.5 @[48rem]:justify-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenBatches(item)}
            >
              Xem lô
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => onOpenCreateBatch(item)}
              className="gap-1"
            >
              <PlusIcon className="size-3.5" />
              <span>Nhập lô</span>
            </Button>
          </div>
        )
      },
    },
  ]
}

