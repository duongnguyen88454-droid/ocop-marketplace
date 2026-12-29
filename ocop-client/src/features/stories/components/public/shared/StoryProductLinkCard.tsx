import { StarIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

interface StoryProductLinkCardProps {
  product: PublicProductCard
}

// Thẻ sản phẩm OCOP gắn kèm trong bài viết (dùng chung cho Desktop & Mobile)
export function StoryProductLinkCard({ product }: StoryProductLinkCardProps) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex items-center gap-3 rounded-xl bg-background p-2.5 transition-colors hover:bg-muted/70"
    >
      <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
        {product.thumbnailUrl ? (
          <img
            src={product.thumbnailUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
            OCOP
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-xs font-semibold text-foreground group-hover:text-primary">
          {product.name}
        </p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#A6822A]">
            {product.ocopStar}
            <StarIcon className="size-3 fill-[#A6822A] text-[#A6822A]" />
          </span>
          <span className="text-xs font-bold text-primary tabular-nums">
            {formatPriceVnd(product.minUnitPrice)}
          </span>
        </div>
      </div>
    </Link>
  )
}
