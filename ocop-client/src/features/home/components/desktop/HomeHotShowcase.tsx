import { Link } from 'react-router'

import { ProductCard, ProductCardSkeleton } from '@/components/common'
import type { RelatedProduct } from '@/types'

interface HomeHotShowcaseProps {
  products: RelatedProduct[]
  isLoading: boolean
}

// Khối Sản phẩm đang hot kiểu Featured Shelf (thẻ dẫn màu thương hiệu bên trái + 3 sản phẩm bên phải)
export function HomeHotShowcase({
  products,
  isLoading,
}: HomeHotShowcaseProps) {
  if (!isLoading && products.length === 0) return null

  const skeletons = [0, 1, 2].map((idx) => (
    <ProductCardSkeleton key={`hot-skeleton-${idx}`} />
  ))

  const cards = products.slice(0, 3).map((product, index) => (
    <ProductCard key={product.id} product={product} index={index} />
  ))

  return (
    <section
      aria-label="Sản phẩm đang hot"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      <div className="flex flex-col justify-between gap-6 rounded-lg bg-primary p-6 text-primary-foreground lg:col-span-3">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold tracking-wider text-primary-light uppercase">
            Bán chạy nhất tuần
          </p>
          <h2 className="text-2xl leading-tight font-bold">
            Sản phẩm đang hot
          </h2>
          <p className="text-sm leading-relaxed text-primary-foreground/85">
            Những đặc sản OCOP được các đối tác doanh nghiệp đặt sỉ và nhập lặp
            lại nhiều nhất trên sàn.
          </p>
        </div>

        <Link
          to="/products?sortBy=best_selling"
          className="inline-flex h-10 w-fit items-center justify-center rounded-md bg-card px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary-light"
        >
          Xem tất cả sản phẩm
        </Link>
      </div>

      <ul className="grid list-none grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-9">
        {isLoading ? skeletons : cards}
      </ul>
    </section>
  )
}

