import { ArrowRightIcon, AwardIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'
import { trackEvent } from '@/features/analytics'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

interface StoryDetailProductsBoxProps {
  storyId: string
  storySlug: string
  products: PublicProductCard[]
  compact?: boolean
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Khối Đặc sản trong câu chuyện: thẻ ngang 2 cột cân đối, cùng trục chiều rộng với bài viết
export function StoryDetailProductsBox({
  storyId,
  storySlug,
  products,
  compact = false,
}: StoryDetailProductsBoxProps) {
  if (products.length === 0) return null

  const productCards = products.map((product) => (
    <li key={product.id}>
      <Link
        to={`/products/${product.id}`}
        onClick={() =>
          trackEvent({
            eventType: 'STORY_PRODUCT_CLICK',
            productId: product.id,
            coopId: product.coopId,
            provinceCode: product.provinceCode,
            metadata: { storyId, slug: storySlug },
          })
        }
        className="group flex h-full items-center gap-4 rounded-2xl bg-card p-3.5 shadow-xs transition-shadow hover:shadow-md"
      >
        <div className="size-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28">
          {product.thumbnailUrl ? (
            <img
              src={product.thumbnailUrl}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-xs font-semibold text-muted-foreground">
              OCOP
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1 truncate text-muted-foreground">
              <MapPinIcon className="size-3 shrink-0" />
              <span className="truncate">
                {getProvinceDisplayName(product.provinceCode)}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#A6822A]">
              <AwardIcon className="size-3.5" />
              <span>OCOP {product.ocopStar}★</span>
            </span>
          </div>

          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {product.name}
          </h3>

          <div className="mt-auto flex items-baseline justify-between gap-2 pt-1">
            <div className="flex items-baseline gap-1">
              <span className="text-base font-bold text-primary tabular-nums">
                {formatPriceVnd(product.minUnitPrice)}
              </span>
              <span className="text-xs text-muted-foreground">/ SP</span>
            </div>

            {product.weightKg !== undefined && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {product.weightKg} kg
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  ))

  return (
    <section aria-label="Đặc sản trong câu chuyện này" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2
          className={
            compact
              ? 'text-base font-bold text-foreground'
              : 'text-xl font-bold text-foreground'
          }
        >
          Đặc sản trong câu chuyện này
        </h2>

        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-hover sm:text-sm"
        >
          <span>Khám phá thêm</span>
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>

      <ul
        className={
          compact
            ? 'grid list-none grid-cols-1 gap-3 p-0'
            : 'grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2'
        }
      >
        {productCards}
      </ul>
    </section>
  )
}
