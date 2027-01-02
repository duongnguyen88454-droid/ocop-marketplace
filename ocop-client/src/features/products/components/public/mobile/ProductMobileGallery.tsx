import { useEffect, useState } from 'react'
import { ArrowLeftIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

import type { ProductImageItem } from '../../../types/publicProduct.types'

interface ProductMobileGalleryProps {
  images: ProductImageItem[]
  productName: string
}

// Gallery ảnh sản phẩm vuốt ngang trên Mobile (tái sử dụng shadcn Carousel / embla-carousel-react)
export function ProductMobileGallery({
  images,
  productName,
}: ProductMobileGalleryProps) {
  const navigate = useNavigate()
  const [api, setApi] = useState<CarouselApi>()
  const [currentIndex, setCurrentIndex] = useState(0)

  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder)

  useEffect(() => {
    if (!api) return
    const handleSelect = () => setCurrentIndex(api.selectedScrollSnap())
    api.on('select', handleSelect)
    api.on('reInit', handleSelect)
    return () => {
      api.off('select', handleSelect)
      api.off('reInit', handleSelect)
    }
  }, [api])

  const imageSlides = sortedImages.map((image, idx) => (
    <CarouselItem key={image.id ?? `${image.sortOrder}-${idx}`}>
      <div className="aspect-square w-full overflow-hidden bg-muted">
        <img
          src={image.imageUrl}
          alt={`${productName} - ảnh ${idx + 1}`}
          loading={idx === 0 ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    </CarouselItem>
  ))

  const dotButtons = sortedImages.map((image, idx) => {
    const isActive = idx === currentIndex
    return (
      <button
        key={image.id ?? `dot-${idx}`}
        type="button"
        aria-label={`Xem ảnh ${idx + 1}`}
        onClick={() => api?.scrollTo(idx)}
        className={cn(
          'h-1.5 cursor-pointer rounded-full transition-all',
          isActive ? 'w-5 bg-white' : 'w-1.5 bg-white/55',
        )}
      />
    )
  })

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-card shadow-xs">
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="Quay lại"
        className="absolute top-3 left-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs"
      >
        <ArrowLeftIcon className="size-4" />
      </button>

      {sortedImages.length > 0 ? (
        <Carousel setApi={setApi} className="w-full">
          <CarouselContent>{imageSlides}</CarouselContent>
        </Carousel>
      ) : (
        <div className="grid aspect-square w-full place-items-center bg-muted text-sm text-muted-foreground">
          Chưa có ảnh sản phẩm
        </div>
      )}

      {sortedImages.length > 1 && (
        <>
          <span className="absolute right-3 bottom-3 z-10 rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-medium text-white tabular-nums">
            {currentIndex + 1}/{sortedImages.length}
          </span>
          <div className="absolute inset-x-0 bottom-3.5 z-10 flex justify-center gap-1.5">
            {dotButtons}
          </div>
        </>
      )}
    </div>
  )
}

