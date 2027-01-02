import { SearchIcon, XIcon } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import type { SellerCollectionTabFilter } from '../../../types/collection.types'

const SELLER_COLLECTION_TABS: {
  value: SellerCollectionTabFilter
  label: string
}[] = [
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'OPEN', label: 'Mở ĐK' },
  { value: 'UPCOMING', label: 'Chờ mở ĐK' },
  { value: 'SCHEDULED', label: 'Chờ chạy' },
  { value: 'LIVE', label: 'Đang chạy' },
  { value: 'ENDED', label: 'Kết thúc' },
]

interface SellerCollectionsFilterBarProps {
  totalCount: number
  tabFilter: SellerCollectionTabFilter
  searchKeyword: string
  onTabChange: (tab: SellerCollectionTabFilter) => void
  onSearchChange: (keyword: string) => void
}

// Thanh tìm kiếm và lọc trạng thái chiến dịch phía Seller (HTX)
export function SellerCollectionsFilterBar({
  totalCount,
  tabFilter,
  searchKeyword,
  onTabChange,
  onSearchChange,
}: SellerCollectionsFilterBarProps) {
  const tabButtons = SELLER_COLLECTION_TABS.map((tab) => {
    const active = tabFilter === tab.value
    const label =
      tab.value === 'ACTIVE' ? `${tab.label} ${totalCount}` : tab.label

    return (
      <button
        key={tab.value}
        type="button"
        onClick={() => onTabChange(tab.value)}
        className={cn(
          'relative shrink-0 cursor-pointer pb-2.5 text-sm font-medium transition-colors',
          active
            ? 'font-semibold text-primary'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {label}
        {active && (
          <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary" />
        )}
      </button>
    )
  })

  return (
    <div className="space-y-3">
      <div className="relative w-full sm:max-w-xs">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchKeyword}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm chiến dịch, dịp lễ..."
          className="h-9 rounded-xl pr-8 pl-9 text-sm"
        />
        {searchKeyword && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-5 overflow-x-auto border-b border-border/50">
        {tabButtons}
      </div>
    </div>
  )
}

