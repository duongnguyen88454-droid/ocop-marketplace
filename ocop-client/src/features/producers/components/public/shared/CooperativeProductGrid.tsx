import { useState } from 'react'

import { ProductCardSkeleton } from '@/components/skeletons'
import { PaginationBar } from '@/components/ui/pagination-bar'
import { ProductCard } from '@/components/ui/product-card'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

const PAGE_SIZE = 6

interface CooperativeProductGridProps {
  products: PublicProductCard[]
  isLoading?: boolean
}

// Lưới hiển thị sản phẩm của Hợp tác xã (hỗ trợ Skeleton + giữ cứng khung ma trận 2x3 = 6 ô/trang)
export function CooperativeProductGrid({
  products,
  isLoading = false,
}: CooperativeProductGridProps) {
  const [page, setPage] = useState(1)

  if (isLoading) {
    const skeletons = Array.from({ length: PAGE_SIZE }, (_, idx) => (
      <ProductCardSkeleton key={`coop-grid-sk-${idx}`} />
    ))

    return (
      <ul
        aria-busy="true"
        className="grid list-none grid-cols-3 gap-x-4 gap-y-6"
      >
        {skeletons}
      </ul>
    )
  }
  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)

  const startIndex = (currentPage - 1) * PAGE_SIZE
  const visibleProducts = products.slice(startIndex, startIndex + PAGE_SIZE)

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-muted/30 px-6 py-14 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Hợp tác xã hiện chưa có sản phẩm nào phù hợp
        </p>
      </div>
    )
  }

  const productCards = visibleProducts.map((product, index) => (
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

  const emptySlotCount = Math.max(0, PAGE_SIZE - visibleProducts.length)
  const emptySlots = Array.from({ length: emptySlotCount }, (_, idx) => (
    <li
      key={`empty-slot-${idx}`}
      aria-hidden="true"
      className="pointer-events-none invisible select-none"
    >
      <div className="aspect-square w-full rounded-xl" />
      <div className="mt-3 h-20" />
    </li>
  ))

  return (
    <div className="space-y-6">
      <ul className="grid list-none grid-cols-3 grid-rows-2 gap-x-4 gap-y-6">
        {productCards}
        {emptySlots}
      </ul>

      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        ariaLabel="Phân trang sản phẩm của Hợp tác xã"
        className="pt-2"
      />
    </div>
  )
}
