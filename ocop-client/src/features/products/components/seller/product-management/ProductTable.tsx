import { useMemo } from 'react'
import { PackageIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { HtxProductSummary } from '../../../types/product.types'
import { buildSellerProductColumns } from '../../../utils/buildSellerProductColumns'

interface ProductTableProps {
  products: HtxProductSummary[]
  isLoading: boolean
  togglingIds: string[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onToggleActive: (product: HtxProductSummary) => void
  onViewDetail: (productId: string) => void
  onResubmitProduct: (productId: string) => void
}

// Bảng danh sách sản phẩm của HTX (tự chuyển thành thẻ trên điện thoại)
export function ProductTable({
  products,
  isLoading,
  togglingIds,
  page,
  limit,
  total,
  onPageChange,
  onToggleActive,
  onViewDetail,
  onResubmitProduct,
}: ProductTableProps) {
  const columns = useMemo(
    () =>
      buildSellerProductColumns({
        togglingIds,
        onToggleActive,
        onViewDetail,
        onResubmitProduct,
      }),
    [onResubmitProduct, onToggleActive, onViewDetail, togglingIds],
  )

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={products.length === 0}
      loadingText="Đang tải danh sách sản phẩm..."
      emptyText="Chưa có sản phẩm nào phù hợp"
      emptyIcon={<PackageIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="sản phẩm"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={products}
        getRowId={(product) => product.id}
      />
    </DataTableShell>
  )
}
