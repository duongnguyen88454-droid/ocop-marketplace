import { useCallback, useMemo, useState } from 'react'
import { BoxesIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { ProductBatch } from '../../../types/batch.types'
import { buildProductBatchColumns } from '../../../utils/buildProductBatchColumns'

interface ProductBatchesTableProps {
  batches: ProductBatch[]
  isLoading: boolean
  isMutating: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onOpenQr: (batch: ProductBatch) => void
  onOpenEdit: (batch: ProductBatch) => void
  onDeleteBatch: (batchId: string) => Promise<void>
}

// Bảng danh sách chi tiết các lô hàng của 1 sản phẩm (tự chuyển thành thẻ trên Mobile)
export function ProductBatchesTable({
  batches,
  isLoading,
  isMutating,
  page,
  limit,
  total,
  onPageChange,
  onOpenQr,
  onOpenEdit,
  onDeleteBatch,
}: ProductBatchesTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const handleConfirmDelete = useCallback(
    async (batchId: string) => {
      try {
        await onDeleteBatch(batchId)
      } finally {
        setConfirmDeleteId(null)
      }
    },
    [onDeleteBatch],
  )

  const columns = useMemo(
    () =>
      buildProductBatchColumns({
        confirmDeleteId,
        isMutating,
        onOpenQr,
        onOpenEdit,
        onRequestDelete: setConfirmDeleteId,
        onCancelDelete: () => setConfirmDeleteId(null),
        onConfirmDelete: handleConfirmDelete,
      }),
    [confirmDeleteId, handleConfirmDelete, isMutating, onOpenEdit, onOpenQr],
  )

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={batches.length === 0}
      loadingText="Đang tải danh sách lô hàng..."
      emptyText="Chưa có lô hàng nào phù hợp. Nhấn 'Nhập lô mới' để tạo lô đầu tiên."
      emptyIcon={<BoxesIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="lô hàng"
      onPageChange={onPageChange}
      bodyMinHeightClassName="min-h-[320px] md:min-h-[490px]"
    >
      <ResponsiveDataTable
        columns={columns}
        data={batches}
        getRowId={(batch) => batch.id}
      />
    </DataTableShell>
  )
}
