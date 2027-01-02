import { useRef, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import type { ProductImageItem } from '../../../../types/publicProduct.types'

interface ProductDetailGalleryProps {
  images: ProductImageItem[]
  productName: string
}

// Khung ảnh chính vuông bo 14px + dải ảnh thu nhỏ gọn trên 1 hàng (hỗ trợ trượt ngang khi nhiều hơn 3–5 ảnh)
export function ProductDetailGallery({
  images,
  productName,
}: ProductDetailGalleryProps) {
  const reduce = !!useReducedMotion()
  const stripRef = useRef<HTMLDivElement>(null)
  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder)
  const [activeIndex, setActiveIndex] = useState(0)
  const currentImage = sortedImages[activeIndex] ?? sortedImages[0]
  const showStripArrows = sortedImages.length > 5

  const scrollStrip = (direction: -1 | 1) => {
    stripRef.current?.scrollBy({
      left: direction * 200,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  const thumbnailButtons = sortedImages.map((image, index) => {
    const isActive = index === activeIndex
    return (
      <button
        key={image.id}
        type="button"
        onClick={() => setActiveIndex(index)}
        aria-label={`Xem ảnh ${index + 1}`}
        aria-current={isActive ? 'true' : undefined}
        className={cn(
          'size-16 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-muted transition-all sm:size-20',
          isActive ? 'ring-2 ring-primary' : 'opacity-75 hover:opacity-100',
        )}
      >
        <img
          src={image.imageUrl}
          alt={`${productName} - ảnh ${index + 1}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </button>
    )
  })

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted">
        <AnimatePresence mode="wait">
          {currentImage && (
            <motion.img
              key={currentImage.id}
              src={currentImage.imageUrl}
              alt={productName}
              initial={reduce ? false : { opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="h-full w-full object-cover"
            />
          )}
        </AnimatePresence>
      </div>

      {sortedImages.length > 1 && (
        <div className="relative flex items-center gap-2">
          {showStripArrows && (
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Cuộn ảnh trước"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-muted text-foreground transition-colors hover:bg-primary-light hover:text-primary"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
          )}

          <div
            ref={stripRef}
            className="flex flex-1 gap-2.5 overflow-x-auto p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {thumbnailButtons}
          </div>

          {showStripArrows && (
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Cuộn ảnh tiếp theo"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-muted text-foreground transition-colors hover:bg-primary-light hover:text-primary"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
