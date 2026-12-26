import { ChevronRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel'
import { ProductCard } from '@/components/ui/product-card'
import { ProductCardSkeleton } from '@/components/ui/product-card-skeleton'
import type { RelatedProduct } from '@/types'

interface HomeMobileProductSectionProps {
  title: string
  viewMoreTo: string
  layout?: 'carousel' | 'grid'
  maxItems?: number
  products: RelatedProduct[]
  isLoading?: boolean
}

// Khối danh sách sản phẩm cho Trang chủ Mobile (nhận dữ liệu từ HomeMobile để không gọi trùng API)
export function HomeMobileProductSection({
  title,
  viewMoreTo,
  layout = 'carousel',
  maxItems = 6,
  products,
  isLoading = false,
}: HomeMobileProductSectionProps) {
  const visibleProducts = products.slice(0, maxItems)

  const skeletonSlides = Array.from({ length: 4 }, (_, idx) => (
    <CarouselItem key={`mob-sk-slide-${idx}`} className="basis-[48%] pl-2.5">
      <ul className="m-0 list-none p-0">
        <ProductCardSkeleton className="w-full" />
      </ul>
    </CarouselItem>
  ))

  const skeletonGridCards = Array.from({ length: 4 }, (_, idx) => (
    <ProductCardSkeleton key={`mob-sk-grid-${idx}`} className="w-full" />
  ))

  const carouselSlides = visibleProducts.map((product, index) => (
    <CarouselItem key={product.id} className="basis-[48%] pl-2.5">
      <ul className="m-0 list-none p-0">
        <ProductCard product={product} index={index} className="w-full" />
      </ul>
    </CarouselItem>
  ))

  const gridCards = visibleProducts.map((product, index) => (
    <ProductCard
      key={product.id}
      product={product}
      index={index}
      className="w-full"
    />
  ))

  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold tracking-tight text-foreground">
          {title}
        </h2>

        <Link
          to={viewMoreTo}
          className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-primary"
        >
          <span>Xem thêm</span>
          <ChevronRightIcon className="size-3.5" />
        </Link>
      </div>

      {layout === 'carousel' ? (
        <Carousel
          opts={{ align: 'start', dragFree: true }}
          className="w-full"
        >
          <CarouselContent className="-ml-2.5 pb-1">
            {isLoading ? skeletonSlides : carouselSlides}
          </CarouselContent>
        </Carousel>
      ) : (
        <ul
          aria-busy={isLoading || undefined}
          className="grid list-none grid-cols-2 gap-2.5"
        >
          {isLoading ? skeletonGridCards : gridCards}
        </ul>
      )}
    </section>
  )
}
