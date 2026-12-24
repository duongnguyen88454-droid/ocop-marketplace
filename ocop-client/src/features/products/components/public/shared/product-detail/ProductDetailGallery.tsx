import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import type { ProductImageItem } from '../../../../types/publicProduct.types'

interface ProductDetailGalleryProps {
  images: ProductImageItem[]
  productName: string
  badge?: string
}

// Khung hiển thị ảnh chính kèm dải ảnh thu nhỏ chọn nhanh
export function ProductDetailGallery({
  images,
  productName,
}: ProductDetailGalleryProps) {
  const reduce = !!useReducedMotion()
  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder)
  const [activeIndex, setActiveIndex] = useState(0)
  const currentImage = sortedImages[activeIndex] ?? sortedImages[0]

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
          'aspect-square w-18 shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-muted transition-all',
          isActive
            ? 'border-primary ring-2 ring-primary/25'
            : 'border-border opacity-75 hover:opacity-100',
        )}
      >
        <img
          src={image.imageUrl}
          alt={`${productName} - ảnh ${index + 1}`}
          className="h-full w-full object-cover"
        />
      </button>
    )
  })

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-muted">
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
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {thumbnailButtons}
        </div>
      )}
    </div>
  )
}
