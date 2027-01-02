import { Link } from 'react-router'

import { ProductCard, ProductCardSkeleton } from '@/components/common'
import type { RelatedProduct } from '@/types'

interface HomeRecommendedGridProps {
  title: string
  subtitle: string
  products: RelatedProduct[]
  isLoading: boolean
}

// Khối Gợi ý cho bạn dạng lưới 2 hàng (tối đa 8 SP) trong khung tách nhịp, tạo khác biệt hẳn với Carousel
export function HomeRecommendedGrid({
  title,
  subtitle,
  products,
  isLoading,
}: HomeRecommendedGridProps) {
  if (!isLoading && products.length === 0) return null

  const skeletons = Array.from({ length: 8 }, (_, idx) => (
    <ProductCardSkeleton key={`rec-skeleton-${idx}`} />
  ))

  const cards = products.slice(0, 8).map((product, index) => (
    <ProductCard key={product.id} product={product} index={index} />
  ))

  return (
    <section
      aria-label={title}
      className="rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-cta uppercase">
            Tuyển chọn phù hợp nhất cho bạn
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        </div>

        <Link
          to="/products"
          className="text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
        >
          Khám phá thêm
        </Link>
      </div>

      <ul className="mt-5 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? skeletons : cards}
      </ul>
    </section>
  )
}

