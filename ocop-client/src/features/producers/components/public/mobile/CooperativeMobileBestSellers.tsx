import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel'
import { ProductCard } from '@/components/ui/product-card'
import type { RelatedProduct } from '@/types'

interface CooperativeMobileBestSellersProps {
  products: RelatedProduct[]
}

// Khối sản phẩm bán chạy của HTX vuốt ngang (tái sử dụng shadcn Carousel + ProductCard)
export function CooperativeMobileBestSellers({
  products,
}: CooperativeMobileBestSellersProps) {
  if (products.length === 0) return null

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
        <CarouselContent className="-ml-2.5 pb-1">{slides}</CarouselContent>
      </Carousel>
    </div>
  )
}

