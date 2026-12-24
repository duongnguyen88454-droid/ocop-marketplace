import { ProductCard } from '@/components/ui/product-card'

import type { PublicProductCard } from '../../../../types/publicProduct.types'

interface CatalogProductGridProps {
  products: PublicProductCard[]
  onClearAll: () => void
}

// Lưới hiển thị danh sách sản phẩm sau khi lọc (map PublicProductCard -> ProductCard chuẩn)
export function CatalogProductGrid({
  products,
  onClearAll,
}: CatalogProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-medium text-foreground">
          Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại
        </p>
        <button
          type="button"
          onClick={onClearAll}
          className="mt-3 inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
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
        metaText: `MOQ: ${product.moq} · ${product.cooperativeName}`,
        image: product.thumbnailUrl ?? undefined,
        to: `/products/${product.id}`,
      }}
    />
  ))

  return (
    <ul className="grid list-none grid-cols-2 gap-x-4 gap-y-6 @[1000px]:grid-cols-3">
      {productItems}
    </ul>
  )
}
