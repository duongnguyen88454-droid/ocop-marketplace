import { AwardIcon, MapPinIcon, StoreIcon } from 'lucide-react'
import { Link } from 'react-router'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'

interface SpotlightProductCardProps {
  product: AdminSubmissionProductItem
  rankIndex: number
  isLead: boolean
  isEditMode?: boolean
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Một thẻ sản phẩm Tiêu điểm cỡ lớn (#1, #2, #3) trong khối SpotlightProductsBlock
export function SpotlightProductCard({
  product,
  rankIndex,
  isLead,
  isEditMode = false,
}: SpotlightProductCardProps) {
  const productUrl = `/products/${product.productId}`

  const titleNode = isEditMode ? (
    <h3 className="line-clamp-2 text-base leading-snug font-semibold text-foreground sm:text-lg">
      {product.productName}
    </h3>
  ) : (
    <Link
      to={productUrl}
      className="line-clamp-2 text-base leading-snug font-semibold text-foreground transition-colors hover:text-primary sm:text-lg"
    >
      {product.productName}
    </Link>
  )

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl bg-card shadow-xs transition-shadow hover:shadow-md',
        isLead ? 'md:col-span-2 md:flex-row' : '',
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden bg-muted',
          isLead ? 'aspect-[16/10] md:aspect-auto md:w-1/2' : 'aspect-[16/10]',
        )}
      >
        {product.thumbnailUrl ? (
          <img
            src={product.thumbnailUrl}
            alt={product.productName}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-2xl font-semibold text-muted-foreground/30">
            {product.productName[0]}
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground shadow-xs">
          #{rankIndex + 1} Tiêu điểm
        </span>
      </div>

      <div
        className={cn(
          'flex flex-1 flex-col gap-2 p-4 sm:p-5',
          isLead ? 'justify-center' : '',
        )}
      >
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {product.provinceCode ? (
            <span className="inline-flex min-w-0 items-center gap-1 truncate">
              <MapPinIcon className="size-3.5 shrink-0" />
              <span className="truncate">
                {getProvinceDisplayName(product.provinceCode)}
              </span>
            </span>
          ) : (
            <span />
          )}
          <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#A6822A]">
            <AwardIcon className="size-3.5" />
            <span>{product.ocopStar}★</span>
          </span>
        </div>

        {titleNode}

        <div className="flex items-baseline gap-2 pt-1">
          <span className="text-lg font-bold text-primary tabular-nums sm:text-xl">
            {formatPriceVnd(product.wholesalePrice)}
          </span>
          <span className="text-xs text-muted-foreground">/ SP</span>
          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
            MOQ {product.moq}
          </span>
        </div>

        <div className="mt-auto flex items-center gap-1.5 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
          <StoreIcon className="size-3.5 shrink-0" />
          <span className="truncate">{product.cooperativeName}</span>
        </div>
      </div>
    </article>
  )
}

