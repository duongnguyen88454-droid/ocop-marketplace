import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

export interface ProductCardData {
  id: string
  title: string
  price: number
  compareAtPrice?: number
  weightKg?: number
  badge?: string
  provinceCode?: string
  moq?: number
  cooperativeName?: string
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

// Thẻ sản phẩm B2B tối giản: góc bo gọn (rounded-lg), bỏ icon trang trí thừa, hiện rõ MOQ & xuất xứ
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
      className="line-clamp-2 min-h-[2.5rem] text-sm leading-snug font-semibold text-foreground transition-colors hover:text-primary"
    >
      {product.title}
    </Link>
  ) : (
    <span className="line-clamp-2 min-h-[2.5rem] text-sm leading-snug font-semibold text-foreground">
      {product.title}
    </span>
  )

  const footerCoopText = product.cooperativeName ?? product.metaText
  const metaParts: string[] = []
  if (product.moq && product.moq > 0) metaParts.push(`Từ ${product.moq} SP`)
  if (product.weightKg !== undefined) metaParts.push(`${product.weightKg} kg`)

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: reduce ? 0 : Math.min(index, 8) * 0.03,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        'group flex min-w-0 flex-col rounded-lg border border-border bg-card p-3 transition-shadow hover:shadow-sm',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
        {hasImage ? (
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            decoding="async"
            onError={() => setImageBroken(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-3xl font-semibold text-muted-foreground/30">
            {product.title[0]}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-1 flex-col gap-1.5">
        {(product.provinceCode || product.badge) && (
          <div className="flex items-center justify-between gap-2 text-xs leading-snug text-muted-foreground">
            {product.provinceCode ? (
              <span className="truncate">
                {getProvinceDisplayName(product.provinceCode)}
              </span>
            ) : (
              <span />
            )}
            {product.badge && (
              <span className="shrink-0 font-semibold text-cta">
                {product.badge}
              </span>
            )}
          </div>
        )}

        {titleNode}

        <div className="mt-0.5 flex items-baseline justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-1.5">
            <span className="text-base font-bold text-primary tabular-nums">
              {formatPriceVnd(product.price)}
            </span>
            <span className="text-xs text-muted-foreground">/ SP</span>
            {product.compareAtPrice && (
              <span className="text-xs text-muted-foreground tabular-nums line-through">
                {formatPriceVnd(product.compareAtPrice)}
              </span>
            )}
          </div>
          {metaParts.length > 0 && (
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {metaParts.join(' · ')}
            </span>
          )}
        </div>

        {footerCoopText && (
          <div className="mt-auto border-t border-border/70 pt-2 text-xs text-muted-foreground">
            <span className="block truncate">{footerCoopText}</span>
          </div>
        )}
      </div>
    </motion.li>
  )
}
