import { useState } from 'react'
import { CheckIcon, StarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface StoryProductSelectorCardProps {
  id: string
  name: string
  thumbnailUrl: string | null
  ocopStar: number
  minUnitPrice: number
  isSelected: boolean
  onToggle: (productId: string) => void
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Thẻ 1 sản phẩm OCOP trong bộ chọn gắn kèm bài viết của HTX
export function StoryProductSelectorCard({
  id,
  name,
  thumbnailUrl,
  ocopStar,
  minUnitPrice,
  isSelected,
  onToggle,
}: StoryProductSelectorCardProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(thumbnailUrl) && failedSrc !== thumbnailUrl

  return (
    <button
      type="button"
      onClick={() => onToggle(id)}
      className={cn(
        'flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition-colors',
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-border/60 bg-card hover:bg-muted/40',
      )}
    >
      <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
        {showImage && thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={name}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(thumbnailUrl)}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[10px] font-medium text-muted-foreground">
            OCOP
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-foreground">{name}</p>
        <div className="mt-0.5 flex items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-0.5 font-medium text-[#A6822A]">
            {ocopStar}
            <StarIcon className="size-2.5 fill-[#A6822A] text-[#A6822A]" />
          </span>
          <span className="font-semibold text-primary tabular-nums">
            {formatPriceVnd(minUnitPrice)}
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
}

