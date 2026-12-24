import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

export interface ProductCardData {
  id: string
  title: string
  price: number
  compareAtPrice?: number
  weightKg?: number
  badge?: string
  metaText?: string
  image?: string
  to?: string
}

export interface ProductCardProps {
  product: ProductCardData
  index?: number
  className?: string
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Component thẻ sản phẩm chuẩn dùng chung toàn dự án (Trang chủ, Danh sách sản phẩm, Gian hàng HTX...)
export function ProductCard({
  product,
  index = 0,
  className,
}: ProductCardProps) {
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
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: reduce ? 0 : Math.min(index, 8) * 0.03,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn('group min-w-0', className)}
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
          <span className="truncate text-xs font-medium text-muted-foreground tabular-nums">
            {product.weightKg !== undefined
              ? `${product.weightKg} kg`
              : 'nhớ thêm trường weightKg vào API'}
          </span>

          <div className="flex items-baseline justify-end gap-2">
            <span className="text-sm font-bold text-primary tabular-nums">
              {formatPriceVnd(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-muted-foreground tabular-nums line-through">
                {formatPriceVnd(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        {product.metaText && (
          <p className="truncate text-xs text-muted-foreground">
            {product.metaText}
          </p>
        )}
      </div>
    </motion.li>
  )
}

