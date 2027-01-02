import { cn } from '@/lib/utils'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import type { SpotlightProductsBlockProps } from '../../../../types/collectionPageBuilder.types'
import { SpotlightProductCard } from './SpotlightProductCard'

interface SpotlightProductsBlockViewProps extends SpotlightProductsBlockProps {
  products: AdminSubmissionProductItem[]
  isEditMode?: boolean
}

// Block 2: Khu vực Sản phẩm Tiêu điểm (#1–#3) dạng lưới thẻ nổi bật kiểu Steam
export function SpotlightProductsBlock({
  heading,
  subheading,
  products,
  isEditMode = false,
}: SpotlightProductsBlockViewProps) {
  const spotlightItems = products.slice(0, 3)

  const cards = spotlightItems.map((product, index) => (
    <SpotlightProductCard
      key={product.productId}
      product={product}
      rankIndex={index}
      isLead={index === 0 && spotlightItems.length === 3}
      isEditMode={isEditMode}
    />
  ))

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      {(heading || subheading) && (
        <div className="mb-4 flex flex-col gap-1">
          {heading && (
            <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {heading}
            </h2>
          )}
          {subheading && (
            <p className="text-sm text-muted-foreground">{subheading}</p>
          )}
        </div>
      )}

      {spotlightItems.length > 0 ? (
        <div
          className={cn(
            'grid gap-4',
            spotlightItems.length === 1
              ? 'grid-cols-1'
              : 'grid-cols-1 md:grid-cols-2',
          )}
        >
          {cards}
        </div>
      ) : (
        <div className="rounded-xl bg-card px-5 py-8 text-center text-sm text-muted-foreground shadow-xs">
          Chọn tối đa 3 sản phẩm đã duyệt ở cột thuộc tính bên phải để hiển thị
          tại khu Tiêu điểm.
        </div>
      )}
    </section>
  )
}
