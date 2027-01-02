import { SlidersHorizontalIcon } from 'lucide-react'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import type { ProductSortOption } from '../../../../types/publicProduct.types'

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'best_selling', label: 'Bán chạy nhất' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
  { value: 'price_asc', label: 'Giá: thấp đến cao' },
  { value: 'price_desc', label: 'Giá: cao đến thấp' },
]

interface ProductFiltersHeaderProps {
  activeFilterCount: number
  mobileOpen: boolean
  sort: ProductSortOption
  onToggleMobileFilters: () => void
  onSortChange: (next: ProductSortOption) => void
}

// Cụm nút mở bộ lọc mobile và dropdown sắp xếp (nằm cùng hàng với chip lọc)
export function ProductFiltersHeader({
  activeFilterCount,
  mobileOpen,
  sort,
  onToggleMobileFilters,
  onSortChange,
}: ProductFiltersHeaderProps) {
  const currentSortLabel =
    SORT_OPTIONS.find((item) => item.value === sort)?.label ?? 'Mới nhất'

  const sortSelectItems = SORT_OPTIONS.map((option) => (
    <SelectItem key={option.value} value={option.value}>
      {option.label}
    </SelectItem>
  ))

  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={onToggleMobileFilters}
        aria-expanded={mobileOpen}
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted @[860px]:hidden"
      >
        <SlidersHorizontalIcon className="size-3.5" />
        <span>
          Bộ lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
        </span>
      </button>

      <Select
        value={sort}
        items={SORT_OPTIONS}
        onValueChange={(next) => {
          if (typeof next === 'string') {
            onSortChange(next as ProductSortOption)
          }
        }}
      >
        <SelectTrigger
          aria-label="Sắp xếp sản phẩm"
          className="w-44 bg-card data-[size=default]:h-9"
        >
          <SelectValue placeholder="Sắp xếp">{currentSortLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false}>
          <SelectGroup>{sortSelectItems}</SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
