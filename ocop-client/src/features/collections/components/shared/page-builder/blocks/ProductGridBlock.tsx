import { ProductCard, type ProductCardData } from '@/components/common'
import { cn } from '@/lib/utils'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import type { ProductGridBlockProps } from '../../../../types/collectionPageBuilder.types'

interface ProductGridBlockViewProps extends ProductGridBlockProps {
  products: AdminSubmissionProductItem[]
  isEditMode?: boolean
}

function toProductCardData(
  item: AdminSubmissionProductItem,
  isEditMode: boolean,
): ProductCardData {
  return {
    id: item.productId,
    title: item.productName,
    price: item.wholesalePrice,
    weightKg: item.weightKg,
    badge: `${item.ocopStar} sao`,
    provinceCode: item.provinceCode,
    moq: item.moq,
    cooperativeName: item.cooperativeName,
    image: item.thumbnailUrl ?? undefined,
    to: isEditMode ? undefined : `/products/${item.productId}`,
  }
}

// Block 3: Lưới sản phẩm chuẩn OCOP (tái sử dụng ProductCard dùng chung toàn dự án)
export function ProductGridBlock({
  heading,
  subheading,
  columns,
  products,
  isEditMode = false,
}: ProductGridBlockViewProps) {
  const cardNodes = products.map((item, index) => (
    <ProductCard
      key={item.productId}
      product={toProductCardData(item, isEditMode)}
      index={index}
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

      {products.length > 0 ? (
        <ul
          className={cn(
            'grid gap-4',
            columns === '4'
              ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
          )}
        >
          {cardNodes}
        </ul>
      ) : (
        <div className="rounded-xl bg-card px-5 py-8 text-center text-sm text-muted-foreground shadow-xs">
          Chưa có sản phẩm nào phù hợp cho lưới trưng bày này.
        </div>
      )}
    </section>
  )
}
