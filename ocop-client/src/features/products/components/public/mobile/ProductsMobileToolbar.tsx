import { SearchBar } from '@/components/ui/search-bar'

import type { ProductSortOption } from '../../../types/publicProduct.types'
import { ProductFiltersHeader } from '../shared/product-filters'

interface ProductsMobileToolbarProps {
  keyword: string
  totalCount: number
  activeFilterCount: number
  filterDrawerOpen: boolean
  sort: ProductSortOption
  onKeywordChange: (next: string) => void
  onOpenFilters: () => void
  onSortChange: (next: ProductSortOption) => void
}

// Thanh tìm kiếm + nút mở bộ lọc bottom-sheet + dropdown sắp xếp cho trang /products Mobile
export function ProductsMobileToolbar({
  keyword,
  totalCount,
  activeFilterCount,
  filterDrawerOpen,
  sort,
  onKeywordChange,
  onOpenFilters,
  onSortChange,
}: ProductsMobileToolbarProps) {
  return (
    <div className="space-y-2.5">
      <SearchBar
        value={keyword}
        onValueChange={onKeywordChange}
        onSearch={onKeywordChange}
        placeholder="Tìm tên sản phẩm, hợp tác xã..."
        enableShortcut={false}
        shortcut=""
      />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {totalCount} sản phẩm
        </span>

        <ProductFiltersHeader
          activeFilterCount={activeFilterCount}
          mobileOpen={filterDrawerOpen}
          sort={sort}
          onToggleMobileFilters={onOpenFilters}
          onSortChange={onSortChange}
        />
      </div>
    </div>
  )
}
