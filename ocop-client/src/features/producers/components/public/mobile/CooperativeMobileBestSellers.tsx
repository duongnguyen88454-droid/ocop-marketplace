import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel'
import { ProductCard } from '@/components/ui/product-card'
import { ProductCardSkeleton } from '@/components/ui/product-card-skeleton'
import type { RelatedProduct } from '@/types'

interface CooperativeMobileBestSellersProps {
  products: RelatedProduct[]
  isLoading?: boolean
}

// Khối sản phẩm bán chạy của HTX vuốt ngang (tái sử dụng shadcn Carousel + ProductCard + Skeleton)
export function CooperativeMobileBestSellers({
  products,
  isLoading = false,
}: CooperativeMobileBestSellersProps) {
  if (!isLoading && products.length === 0) return null

  const skeletonSlides = Array.from({ length: 4 }, (_, idx) => (
    <CarouselItem key={`coop-sk-${idx}`} className="basis-[48%] pl-2.5">
      <ul className="m-0 list-none p-0">
        <ProductCardSkeleton className="w-full" />
      </ul>
    </CarouselItem>
  ))

  const slides = products.map((product, index) => (
    <CarouselItem key={product.id} className="basis-[48%] pl-2.5">
      <ul className="m-0 list-none p-0">
        <ProductCard product={product} index={index} className="w-full" />
      </ul>
    </CarouselItem>
  ))

  return (
    <div className="space-y-2.5">
      <h2 className="text-sm font-bold text-foreground">
        Sản phẩm bán chạy của HTX
      </h2>
      <Carousel opts={{ align: 'start', dragFree: true }} className="w-full">
        <CarouselContent className="-ml-2.5 pb-1">
          {isLoading ? skeletonSlides : slides}
        </CarouselContent>
      </Carousel>
    </div>
  )
}
