import { ProductCardSkeleton } from '@/components/skeletons'
import { PaginationBar } from '@/components/ui/pagination-bar'
import { ProductCard } from '@/components/ui/product-card'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

interface CooperativeMobileProductGridProps {
  products: PublicProductCard[]
  isLoading?: boolean
  currentPage: number
  totalPages: number
  onPageChange: (nextPage: number) => void
}

// Lưới 2 cột sản phẩm của gian hàng HTX trên Mobile kèm Skeleton & phân trang
export function CooperativeMobileProductGrid({
  products,
  isLoading = false,
  currentPage,
  totalPages,
  onPageChange,
}: CooperativeMobileProductGridProps) {
  if (isLoading) {
    const skeletons = Array.from({ length: 4 }, (_, idx) => (
      <ProductCardSkeleton key={`coop-mob-grid-sk-${idx}`} className="w-full" />
    ))

    return (
      <ul aria-busy="true" className="grid list-none grid-cols-2 gap-2.5">
        {skeletons}
      </ul>
    )
  }
  if (products.length === 0) {
    return (
      <div className="rounded-xl bg-background px-4 py-10 text-center text-xs text-muted-foreground">
        Không có sản phẩm phù hợp trong gian hàng
      </div>
    )
  }

  const productCards = products.map((product, index) => (
    <ProductCard
      key={product.id}
      index={index}
      className="w-full"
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
    <div className="space-y-4">
      <ul className="grid list-none grid-cols-2 gap-2.5">{productCards}</ul>

      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        ariaLabel="Phân trang sản phẩm của Hợp tác xã"
      />
    </div>
  )
}

