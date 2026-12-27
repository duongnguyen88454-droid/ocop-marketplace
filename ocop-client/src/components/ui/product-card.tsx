import { useState } from 'react'
import { AwardIcon, MapPinIcon, StoreIcon } from 'lucide-react'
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

// Component thẻ sản phẩm chuẩn dùng chung toàn dự án (ảnh bo góc, vị trí, tên, giá/SP, MOQ + khối lượng, chân thẻ HTX)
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
  const formattedBadge = product.badge?.replace(/\s*sao$/i, '★')

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: reduce ? 0 : Math.min(index, 8) * 0.03,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        'group flex min-w-0 flex-col rounded-xl bg-card p-3 shadow-xs transition-shadow hover:shadow-sm',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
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
        {(product.provinceCode || formattedBadge) && (
          <div className="flex items-center justify-between gap-2 text-[13px] leading-snug text-neutral-600">
            {product.provinceCode ? (
              <span className="inline-flex min-w-0 items-center gap-1 truncate">
                <MapPinIcon className="size-3.5 shrink-0 text-neutral-500" />
                <span className="truncate">
                  {getProvinceDisplayName(product.provinceCode)}
                </span>
              </span>
            ) : (
              <span />
            )}
            {formattedBadge && (
              <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#A6822A]">
                <AwardIcon className="size-3.5 shrink-0" />
                <span>{formattedBadge}</span>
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
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {product.weightKg !== undefined
              ? `${product.weightKg} kg`
              : 'nhớ thêm weightKg'}
          </span>
        </div>

        {footerCoopText && (
          <div className="mt-auto flex items-center gap-1.5 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
            <StoreIcon className="size-3.5 shrink-0" />
            <span className="truncate">{footerCoopText}</span>
          </div>
        )}
      </div>
    </motion.li >
  )
}
