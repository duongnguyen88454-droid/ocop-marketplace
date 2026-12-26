import { useState } from 'react'
import { useNavigate } from 'react-router'

import { Card, CardContent } from '@/components/ui/card'

import { useProductBatchesDialog } from '../../../hooks/seller/useProductBatchesDialog'
import { useSellerInventoryList } from '../../../hooks/seller/useSellerInventoryList'
import type { ProductInventorySummary } from '../../../types/batch.types'
import { BatchFiltersBar } from './BatchFiltersBar'
import { CreateBatchDialog } from './CreateBatchDialog'
import { InventorySummaryTable } from './InventorySummaryTable'

// Thành phần chính quản lý tổng quan kho & điều hướng sang trang chi tiết lô hàng của từng sản phẩm
export function BatchManagement() {
  const navigate = useNavigate()
  const {
    items,
    total,
    page,
    limit,
    isLoading,
    filter,
    setPage,
    refreshList,
    handleKeywordChange,
    handleStatusChange,
    handleToggleExpiringSoon,
    handleSearch,
    handleResetFilter,
  } = useSellerInventoryList()

  const [createTarget, setCreateTarget] =
    useState<ProductInventorySummary | null>(null)

  const { isMutating, handleCreateBatch } = useProductBatchesDialog(null, () =>
    refreshList(),
  )

  const handleOpenBatches = (product: ProductInventorySummary) => {
    navigate(`/seller/batches/${product.productId}`, {
      state: { productName: product.productName },
    })
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-2.5 pb-4">
          <BatchFiltersBar
            filter={filter}
            isLoading={isLoading}
            onKeywordChange={handleKeywordChange}
            onStatusChange={handleStatusChange}
            onToggleExpiringSoon={handleToggleExpiringSoon}
            onSearch={handleSearch}
            onReset={handleResetFilter}
          />

          <InventorySummaryTable
            items={items}
            isLoading={isLoading}
            page={page}
            limit={limit}
            total={total}
            onPageChange={setPage}
            onOpenBatches={handleOpenBatches}
            onOpenCreateBatch={setCreateTarget}
          />
        </CardContent>
      </Card>

      <CreateBatchDialog
        open={Boolean(createTarget)}
        productName={createTarget?.productName ?? ''}
        isSubmitting={isMutating}
        onClose={() => setCreateTarget(null)}
        onSubmit={async (payload) => {
          if (!createTarget) return
          await handleCreateBatch(createTarget.productId, payload)
        }}
      />
    </div>
  )
}
