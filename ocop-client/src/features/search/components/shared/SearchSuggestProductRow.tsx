import { StarIcon } from 'lucide-react'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { SearchSuggestProductItem } from '../../types/search.types'

interface SearchSuggestProductRowProps {
  product: SearchSuggestProductItem
  onSelect: (product: SearchSuggestProductItem) => void
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// 1 dòng sản phẩm gợi ý trong dropdown tìm kiếm toàn cục
export function SearchSuggestProductRow({
  product,
  onSelect,
}: SearchSuggestProductRowProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted/70"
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
          <div className="flex size-full items-center justify-center text-[10px] font-medium text-muted-foreground">
            OCOP
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {product.name}
        </p>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#A6822A]">
            {product.ocopStar}
            <StarIcon className="size-3 fill-[#A6822A] text-[#A6822A]" />
          </span>
          <span className="truncate">
            · {product.cooperativeName} ·{' '}
            {getProvinceDisplayName(product.provinceCode)}
          </span>
        </div>
      </div>

      <span className="shrink-0 text-xs font-bold text-primary tabular-nums">
        {formatPriceVnd(product.minUnitPrice)}
      </span>
    </button>
  )
}

