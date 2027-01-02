import { useMemo } from 'react'
import { BoxesIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { ProductInventorySummary } from '../../../types/batch.types'
import { buildInventoryColumns } from '../../../utils/buildInventoryColumns'

interface InventorySummaryTableProps {
  items: ProductInventorySummary[]
  isLoading: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onOpenBatches: (product: ProductInventorySummary) => void
  onOpenCreateBatch: (product: ProductInventorySummary) => void
}

// Bảng tổng quan tồn kho gom theo sản phẩm (tự chuyển thành thẻ trên Mobile)
export function InventorySummaryTable({
  items,
  isLoading,
  page,
  limit,
  total,
  onPageChange,
  onOpenBatches,
  onOpenCreateBatch,
}: InventorySummaryTableProps) {
  const columns = useMemo(
    () => buildInventoryColumns({ onOpenBatches, onOpenCreateBatch }),
    [onOpenBatches, onOpenCreateBatch],
  )

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={items.length === 0}
      loadingText="Đang tải tồn kho lô hàng..."
      emptyText="Chưa có sản phẩm nào trong kho"
      emptyIcon={<BoxesIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="sản phẩm"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={items}
        getRowId={(item) => item.productId}
      />
    </DataTableShell>
  )
}
