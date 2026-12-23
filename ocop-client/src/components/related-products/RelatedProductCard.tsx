import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import type { RelatedProduct } from './types'

interface RelatedProductCardProps {
  product: RelatedProduct
  index: number
  isAdding: boolean
  isAdded: boolean
  onQuickAdd: (product: RelatedProduct) => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Thẻ hiển thị 1 sản phẩm OCOP dùng chung (ảnh vuông, badge, nút thêm nhanh, giá VNĐ, MOQ, đánh giá sao)
export function RelatedProductCard({
  product,
  index,
}: RelatedProductCardProps) {
  const reduce = !!useReducedMotion()
  const [imageBroken, setImageBroken] = useState(false)
  const hasImage = Boolean(product.image) && !imageBroken

  const titleNode = product.to ? (
    <Link
      to={product.to}
      className="line-clamp-2 min-w-0 text-sm font-medium text-foreground transition-colors hover:text-primary"
    >
      {product.title}
    </Link>
  ) : (
    <span className="line-clamp-2 min-w-0 text-sm font-medium text-foreground">
      {product.title}
    </span>
  )

  return (
    <motion.li
      className="group w-[72%] shrink-0 snap-start @[480px]:w-[45%] @[760px]:w-[calc((100%-3rem)/4)]"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: reduce ? 0 : index * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
        {hasImage ? (
          <img
            src={product.image}
            alt={product.title}
            onError={() => setImageBroken(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-4xl font-semibold text-muted-foreground/30">
            {product.title[0]}
          </span>
        )}

        {product.badge && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-xs">
            {product.badge}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-1">
        {titleNode}

        <div className="flex items-baseline justify-between gap-2">
          {product.weightKg !== undefined ? (
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {product.weightKg} kg
            </span>
          ) : (
            <span />
          )}

          <div className="flex items-baseline justify-end gap-2">
            <span className="text-sm font-bold text-primary tabular-nums">
              {formatPriceVnd(product.price)}
            </span>
          </div>
        </div>

        {product.metaText && (
          <p className="truncate text-left text-xs text-muted-foreground">
            {product.metaText}
          </p>
        )}
      </div>
    </motion.li>
  )
}

