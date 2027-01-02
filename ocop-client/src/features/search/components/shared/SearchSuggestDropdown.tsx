import { ArrowRightIcon, ClockIcon, SearchIcon, XIcon } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'

import type { SearchSuggestProductItem } from '../../types/search.types'
import { SearchSuggestProductRow } from './SearchSuggestProductRow'

interface SearchSuggestDropdownProps {
  keyword: string
  products: SearchSuggestProductItem[]
  isLoading: boolean
  hasSearched: boolean
  recentSearches: string[]
  onSelectProduct: (product: SearchSuggestProductItem) => void
  onSelectKeyword: (keyword: string) => void
  onRemoveRecent: (keyword: string) => void
  onClearRecent: () => void
}

// Nội dung dropdown gắn vào SearchBar: lịch sử tìm kiếm gần đây, skeleton loading và tối đa 5 sản phẩm gợi ý
export function SearchSuggestDropdown({
  keyword,
  products,
  isLoading,
  hasSearched,
  recentSearches,
  onSelectProduct,
  onSelectKeyword,
  onRemoveRecent,
  onClearRecent,
}: SearchSuggestDropdownProps) {
  const trimmed = keyword.trim()

  // Trạng thái chưa gõ gì: hiện lịch sử tìm kiếm gần đây (nếu có)
  if (!trimmed) {
    if (recentSearches.length === 0) return null

    const recentRows = recentSearches.map((item) => (
      <div
        key={item}
        className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-muted/70"
      >
        <button
          type="button"
          onClick={() => onSelectKeyword(item)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-sm text-foreground"
        >
          <ClockIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{item}</span>
        </button>
        <button
          type="button"
          aria-label={`Xóa từ khóa ${item}`}
          onClick={() => onRemoveRecent(item)}
          className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <XIcon className="size-3" />
        </button>
      </div>
    ))

    return (
      <div className="p-2">
        <div className="mb-1 flex items-center justify-between px-2.5 py-1">
          <span className="text-xs font-semibold text-muted-foreground">
            Tìm kiếm gần đây
          </span>
          <button
            type="button"
            onClick={onClearRecent}
            className="cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Xóa tất cả
          </button>
        </div>
        <div className="space-y-0.5">{recentRows}</div>
      </div>
    )
  }

  // Trạng thái đang gọi API gợi ý: hiển thị Skeleton gọn gàng
  if (isLoading) {
    const skeletonRows = [0, 1, 2].map((index) => (
      <div key={index} className="flex items-center gap-3 px-2.5 py-2">
        <Skeleton className="size-10 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-3.5 w-16 shrink-0" />
      </div>
    ))

    return <div className="space-y-0.5 p-2">{skeletonRows}</div>
  }

  // Trạng thái tìm không thấy kết quả nào
  if (hasSearched && products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 px-4 py-6 text-center">
        <SearchIcon className="size-5 text-muted-foreground/70" />
        <p className="text-sm font-medium text-foreground">
          Không tìm thấy sản phẩm cho &ldquo;{trimmed}&rdquo;
        </p>
        <p className="text-xs text-muted-foreground">
          Thử gõ tên sản phẩm hoặc tên Hợp tác xã ngắn hơn.
        </p>
      </div>
    )
  }

  const productRows = products.map((product) => (
    <SearchSuggestProductRow
      key={product.id}
      product={product}
      onSelect={onSelectProduct}
    />
  ))

  return (
    <div className="p-2">
      <div className="mb-1 px-2.5 py-1">
        <span className="text-xs font-semibold text-muted-foreground">
          Sản phẩm gợi ý
        </span>
      </div>

      <div className="space-y-0.5">{productRows}</div>

      <div className="mt-1.5 border-t border-border/60 pt-1.5">
        <button
          type="button"
          onClick={() => onSelectKeyword(trimmed)}
          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/8"
        >
          <span className="truncate">
            Xem tất cả kết quả cho &ldquo;{trimmed}&rdquo;
          </span>
          <ArrowRightIcon className="size-3.5 shrink-0" />
        </button>
      </div>
    </div>
  )
}

