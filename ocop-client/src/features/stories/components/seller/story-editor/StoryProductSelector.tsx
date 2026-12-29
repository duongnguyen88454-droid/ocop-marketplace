import { CheckIcon, PackageIcon, StarIcon } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import type { StorySelectableProduct } from '../../../types/story.types'

interface StoryProductSelectorProps {
  products: StorySelectableProduct[]
  selectedIds: string[]
  isLoading: boolean
  onToggle: (productId: string) => void
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

export function StoryProductSelector({
  products,
  selectedIds,
  isLoading,
  onToggle,
}: StoryProductSelectorProps) {
  if (isLoading) {
    const skeletonItems = [0, 1, 2].map((index) => (
      <div key={index} className="flex items-center gap-2.5 p-2">
        <Skeleton className="size-10 rounded-lg" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    ))
    return <div className="space-y-1">{skeletonItems}</div>
  }

  if (products.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-muted/50 px-3.5 py-3 text-xs text-muted-foreground">
        <PackageIcon className="size-4 shrink-0" />
        <span>HTX chưa có sản phẩm nào để nhúng vào câu chuyện.</span>
      </div>
    )
  }

  const productItems = products.map((product) => {
    const isSelected = selectedIds.includes(product.id)
    return (
      <button
        key={product.id}
        type="button"
        onClick={() => onToggle(product.id)}
        className={cn(
          'flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition-colors',
          isSelected
            ? 'border-primary bg-primary/5'
            : 'border-border/60 bg-card hover:bg-muted/40',
        )}
      >
        <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-muted">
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
          <p className="truncate text-xs font-semibold text-foreground">
            {product.name}
          </p>
          <div className="mt-0.5 flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-medium text-[#A6822A]">
              {product.ocopStar}
              <StarIcon className="size-2.5 fill-[#A6822A] text-[#A6822A]" />
            </span>
            <span className="font-semibold text-primary tabular-nums">
              {formatPriceVnd(product.minUnitPrice)}
            </span>
          </div>
        </div>

        <span
          className={cn(
            'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
            isSelected
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background',
          )}
        >
          {isSelected && <CheckIcon className="size-3" />}
        </span>
      </button>
    )
  })

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{productItems}</div>
  )
}

