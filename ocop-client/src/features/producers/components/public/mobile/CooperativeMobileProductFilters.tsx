import { SearchBar } from '@/components/ui/search-bar'
import { cn } from '@/lib/utils'

const STAR_FILTERS: { value: number | null; label: string }[] = [
  { value: null, label: 'Tất cả' },
  { value: 5, label: 'OCOP 5★' },
  { value: 4, label: 'OCOP 4★' },
  { value: 3, label: 'OCOP 3★' },
]

interface CooperativeMobileProductFiltersProps {
  totalCount: number
  keyword: string
  selectedStar: number | null
  onKeywordChange: (next: string) => void
  onStarChange: (next: number | null) => void
}

// Thanh tìm kiếm nội bộ gian hàng + hàng chip lọc hạng sao OCOP
export function CooperativeMobileProductFilters({
  totalCount,
  keyword,
  selectedStar,
  onKeywordChange,
  onStarChange,
}: CooperativeMobileProductFiltersProps) {
  const starChips = STAR_FILTERS.map((option) => {
    const isActive = selectedStar === option.value
    return (
      <button
        key={option.label}
        type="button"
        onClick={() => onStarChange(option.value)}
        className={cn(
          'shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
          isActive
            ? 'bg-primary text-primary-foreground'
            : 'bg-background text-foreground',
        )}
      >
        {option.label}
      </button>
    )
  })

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-bold text-foreground">
        Tất cả sản phẩm ({totalCount})
      </h2>

      <SearchBar
        value={keyword}
        onValueChange={onKeywordChange}
        onSearch={onKeywordChange}
        placeholder="Tìm sản phẩm trong gian hàng..."
        enableShortcut={false}
        shortcut=""
      />

      <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {starChips}
      </div>
    </div>
  )
}

