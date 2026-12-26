import { useEffect, useState } from 'react'
import { ArrowLeftIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { Card, CardContent } from '@/components/ui/card'

import { getHtxProductDetail } from '../../../api/htxProductsApi'
import { useProductBatchesDialog } from '../../../hooks/seller/useProductBatchesDialog'
import type { ProductBatch } from '../../../types/batch.types'
import { BatchQrDialog } from './BatchQrDialog'
import { CreateBatchDialog } from './CreateBatchDialog'
import { ProductBatchesFiltersBar } from './ProductBatchesFiltersBar'
import { ProductBatchesTable } from './ProductBatchesTable'
import { UpdateBatchQtyDialog } from './UpdateBatchQtyDialog'

interface ProductBatchesLocationState {
  productName?: string
}

interface ProductBatchesViewProps {
  productId: string
}

// Trang chi tiết danh sách lô hàng FEFO của 1 sản phẩm (/seller/batches/:productId)
export function ProductBatchesView({ productId }: ProductBatchesViewProps) {
  const location = useLocation()
  const navState = location.state as ProductBatchesLocationState | null
  const [productName, setProductName] = useState(
    navState?.productName ?? 'Đang tải thông tin sản phẩm...',
  )
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingBatch, setEditingBatch] = useState<ProductBatch | null>(null)
  const [qrBatch, setQrBatch] = useState<ProductBatch | null>(null)

  const {
    batches,
    total,
    page,
    limit,
    isLoading,
    isMutating,
    filter,
    setPage,
    setKeyword,
    handleStatusChange,
    handleSearch,
    resetDialogState,
    handleCreateBatch,
    handleUpdateQty,
    handleDeleteBatch,
  } = useProductBatchesDialog(productId)

  // Nếu người dùng mở trực tiếp URL hoặc F5 trang thì tải tên sản phẩm từ BE
  useEffect(() => {
    if (navState?.productName) {
      setProductName(navState.productName)
      return
    }
    let active = true
    const loadProductName = async () => {
      try {
        const detail = await getHtxProductDetail(productId)
        if (active) setProductName(detail.name)
      } catch {
        if (active) setProductName('Sản phẩm OCOP')
      }
    }
    void loadProductName()
    return () => {
      active = false
    }
  }, [navState?.productName, productId])

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-3 px-4 pt-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <div className="min-w-0 space-y-1">
              <Link
                to="/seller/batches"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <ArrowLeftIcon className="size-3.5" />
                <span>Quay lại tổng quan Kho &amp; Lô hàng</span>
              </Link>
              <h1 className="truncate text-lg font-bold text-foreground sm:text-xl">
                {productName}
              </h1>
            </div>
          </div>

          <ProductBatchesFiltersBar
            filter={filter}
            isLoading={isLoading}
            onKeywordChange={setKeyword}
            onStatusChange={handleStatusChange}
            onSearch={handleSearch}
            onReset={resetDialogState}
            onOpenCreate={() => setIsCreateOpen(true)}
          />

          <ProductBatchesTable
            batches={batches}
            isLoading={isLoading}
            isMutating={isMutating}
            page={page}
            limit={limit}
            total={total}
            onPageChange={setPage}
            onOpenQr={setQrBatch}
            onOpenEdit={setEditingBatch}
            onDeleteBatch={handleDeleteBatch}
          />
        </CardContent>
      </Card>

      <CreateBatchDialog
        open={isCreateOpen}
        productName={productName}
        isSubmitting={isMutating}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (payload) => {
          await handleCreateBatch(productId, payload)
        }}
      />

      <UpdateBatchQtyDialog
        batch={editingBatch}
        isSubmitting={isMutating}
        onClose={() => setEditingBatch(null)}
        onSubmit={async (batchId, remainingQty) => {
          await handleUpdateQty(batchId, { remainingQty })
        }}
      />

      <BatchQrDialog
        batch={qrBatch}
        productName={productName}
        onClose={() => setQrBatch(null)}
      />
    </div>
  )
}

