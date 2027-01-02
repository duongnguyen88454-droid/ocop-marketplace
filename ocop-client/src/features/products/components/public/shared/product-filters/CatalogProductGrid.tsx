import { ProductListSchema } from '@/components/common/ProductListSchema'
import { PaginationBar } from '@/components/common'
import { ProductCard } from '@/components/common'
import { ProductCardSkeleton } from '@/components/common'

import type { PublicProductCard } from '../../../../types/publicProduct.types'

const SKELETON_COUNT = 12 // Lưới 4x3 khi đang tải API

interface CatalogProductGridProps {
  products: PublicProductCard[]
  isLoading?: boolean
  currentPage: number
  totalPages: number
  onPageChange: (nextPage: number) => void
  onClearAll: () => void
}

// Lưới sản phẩm hỗ trợ Skeleton khi tải API + thanh phân trang số tái sử dụng PaginationBar (tối đa 20 SP/trang)
export function CatalogProductGrid({
  products,
  isLoading = false,
  currentPage,
  totalPages,
  onPageChange,
  onClearAll,
}: CatalogProductGridProps) {
  if (isLoading) {
    const skeletonItems = Array.from({ length: SKELETON_COUNT }, (_, idx) => (
      <ProductCardSkeleton key={`skeleton-${idx}`} />
    ))

    return (
      <ul
        aria-busy="true"
        aria-label="Đang tải danh sách sản phẩm"
        className="grid list-none grid-cols-2 gap-4 @[640px]:grid-cols-3 @[920px]:grid-cols-4"
      >
        {skeletonItems}
      </ul>
    )
  }

  if (products.length === 0) {
    return (
      <div className="rounded-xl bg-card px-6 py-14 text-center shadow-xs">
        <p className="text-sm font-medium text-foreground">
          Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại
        </p>
        <button
          type="button"
          onClick={onClearAll}
          className="mt-3 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Xóa toàn bộ bộ lọc
        </button>
      </div>
    )
  }

  const productItems = products.map((product, index) => (
    <ProductCard
      key={product.id}
      index={index}
      product={{
        id: product.id,
        title: product.name,
        price: product.minUnitPrice,
        weightKg: product.weightKg,
        badge: `OCOP ${product.ocopStar} sao`,
        provinceCode: product.provinceCode,
        moq: product.moq,
        cooperativeName: product.cooperativeName,
        image: product.thumbnailUrl ?? undefined,
        to: `/products/${product.id}`,
      }}
    />
  ))

  return (
    <div className="space-y-6">
      <ProductListSchema products={products} />
      <ul className="grid list-none grid-cols-2 gap-4 @[640px]:grid-cols-3 @[920px]:grid-cols-4">
        {productItems}
      </ul>

      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        ariaLabel="Phân trang danh sách sản phẩm OCOP"
      />
    </div>
  )
}
