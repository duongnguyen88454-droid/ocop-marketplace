import { Card, CardContent } from '@/components/ui/card'

import {
  useCreateSellerProduct,
  useResubmitProduct,
  useSellerProductDetail,
  useSellerProductList,
} from '../../../hooks/seller'
import { CreateProductDialog } from './create-dialog'
import { ProductDetailEditDialog } from './detail-edit-dialog'
import { ProductFiltersBar } from './ProductFiltersBar'
import { ProductTable } from './ProductTable'
import { ResubmitProductDialog } from './resubmit-dialog'

// Thành phần chính quản lý danh sách, thêm mới, chỉnh sửa và nộp lại OCOP cho sản phẩm của HTX
export function ProductManagement() {
  const {
    products,
    total,
    isLoading,
    togglingIds,
    filter,
    page,
    limit,
    setPage,
    refreshList,
    handleKeywordChange,
    handleIsActiveChange,
    handleCertStatusChange,
    handleSearch,
    handleResetFilter,
    handleToggleActive,
  } = useSellerProductList()

  const {
    isCreateOpen,
    isCreating,
    handleOpenCreate,
    handleCloseCreate,
    handleCreateProduct,
  } = useCreateSellerProduct(() => refreshList(true))

  const {
    isDetailOpen,
    isDetailLoading,
    isUpdating,
    selectedProduct,
    handleOpenDetail,
    handleCloseDetail,
    handleUpdateProduct,
  } = useSellerProductDetail(() => refreshList())

  const {
    isResubmitOpen,
    isResubmitLoading,
    isResubmitting,
    resubmitProduct,
    handleOpenResubmit,
    handleCloseResubmit,
    handleResubmitProduct,
  } = useResubmitProduct(() => refreshList())

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-2.5 pb-4">
          <ProductFiltersBar
            filter={filter}
            isLoading={isLoading}
            onKeywordChange={handleKeywordChange}
            onIsActiveChange={handleIsActiveChange}
            onCertStatusChange={handleCertStatusChange}
            onSearch={handleSearch}
            onReset={handleResetFilter}
            onOpenCreate={handleOpenCreate}
          />

          <ProductTable
            products={products}
            isLoading={isLoading}
            togglingIds={togglingIds}
            page={page}
            limit={limit}
            total={total}
            onPageChange={setPage}
            onToggleActive={handleToggleActive}
            onViewDetail={handleOpenDetail}
            onResubmitProduct={handleOpenResubmit}
          />
        </CardContent>
      </Card>

      <CreateProductDialog
        open={isCreateOpen}
        isSubmitting={isCreating}
        onClose={handleCloseCreate}
        onSubmit={handleCreateProduct}
      />

      <ProductDetailEditDialog
        open={isDetailOpen}
        isLoading={isDetailLoading}
        isSubmitting={isUpdating}
        product={selectedProduct}
        onClose={handleCloseDetail}
        onSave={handleUpdateProduct}
      />

      <ResubmitProductDialog
        open={isResubmitOpen}
        isLoading={isResubmitLoading}
        isSubmitting={isResubmitting}
        product={resubmitProduct}
        onClose={handleCloseResubmit}
        onSubmit={handleResubmitProduct}
      />
    </div>
  )
}
