import { MapPinIcon, StarIcon } from 'lucide-react'

import {
  getProvinceDisplayName,
  getProvinceRegion,
  getRegionLabel,
} from '@/constants/vietnamProvinces'

import type { StorySelectableProduct } from '../../../types/story.types'
import { StoryMarkdownRenderer } from '../StoryMarkdownRenderer'

interface StoryLivePreviewProps {
  title: string
  coverImage: string
  content: string
  cooperativeName: string
  provinceCode?: string | null
  selectedProducts: StorySelectableProduct[]
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

export function StoryLivePreview({
  title,
  coverImage,
  content,
  cooperativeName,
  provinceCode,
  selectedProducts,
}: StoryLivePreviewProps) {
  const region = provinceCode ? getProvinceRegion(provinceCode) : null

  const productCards = selectedProducts.map((product) => (
    <div
      key={product.id}
      className="flex items-center gap-3 rounded-xl bg-background p-2.5 shadow-xs"
    >
      <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
        {product.thumbnailUrl ? (
          <img
            src={product.thumbnailUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
            OCOP
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-xs font-semibold text-foreground">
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
    </div>
  ))

  return (
    <div className="h-full overflow-y-auto bg-background p-5 lg:p-6">
      <article className="mx-auto max-w-2xl rounded-xl bg-card p-5 shadow-xs sm:p-6">
        {coverImage ? (
          <div className="mb-5 aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
            <img
              src={coverImage}
              alt={title || 'Ảnh bìa câu chuyện OCOP'}
              className="size-full object-cover"
            />
          </div>
        ) : (
          <div className="mb-5 flex aspect-[16/9] w-full items-center justify-center rounded-xl bg-muted/60 text-xs text-muted-foreground">
            Chưa có ảnh bìa câu chuyện
          </div>
        )}

        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          {region && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
              {getRegionLabel(region)}
            </span>
          )}
          {provinceCode && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <MapPinIcon className="size-3.5 text-primary" />
              {getProvinceDisplayName(provinceCode)}
            </span>
          )}
          <span className="text-muted-foreground">· {cooperativeName}</span>
        </div>

        <h1 className="mb-5 text-2xl font-bold leading-snug text-foreground sm:text-3xl">
          {title.trim() || 'Tiêu đề câu chuyện của bạn...'}
        </h1>

        <StoryMarkdownRenderer markdown={content} />

        {selectedProducts.length > 0 && (
          <section className="mt-8 border-t border-border/70 pt-5">
            <h2 className="mb-3 text-sm font-bold text-foreground">
              Đặc sản trong câu chuyện này ({selectedProducts.length})
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {productCards}
            </div>
          </section>
        )}
      </article>
    </div>
  )
}

