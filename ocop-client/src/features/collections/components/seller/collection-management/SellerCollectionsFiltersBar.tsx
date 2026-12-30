import { cn } from '@/lib/utils'

import type { SellerCollectionTabFilter } from '../../../hooks/useSellerCollections'

const SELLER_COLLECTION_TABS: {
  value: SellerCollectionTabFilter
  label: string
}[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'OPEN', label: 'Đang mở đăng ký' },
  { value: 'LIVE', label: 'Đang chạy' },
  { value: 'JOINED', label: 'HTX đã đăng ký' },
]

interface SellerCollectionsFiltersBarProps {
  totalCount: number
  tabFilter: SellerCollectionTabFilter
  onTabChange: (tab: SellerCollectionTabFilter) => void
}

// Thanh tiêu đề và tab lọc chiến dịch mùa vụ bên Kênh HTX
export function SellerCollectionsFiltersBar({
  totalCount,
  tabFilter,
  onTabChange,
}: SellerCollectionsFiltersBarProps) {
  const tabButtons = SELLER_COLLECTION_TABS.map((tab) => {
    const active = tabFilter === tab.value
    const label =
      tab.value === 'ALL' ? `${tab.label} ${totalCount}` : tab.label

    return (
      <button
        key={tab.value}
        type="button"
        onClick={() => onTabChange(tab.value)}
        className={cn(
          'relative shrink-0 cursor-pointer pb-3 text-sm transition-colors',
          active
            ? 'font-semibold text-primary after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:rounded-full after:bg-primary'
            : 'font-medium text-muted-foreground hover:text-foreground',
        )}
      >
        {label}
      </button>
    )
  })

  return (
    <div className="border-b border-border/50 pt-1">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Chiến dịch mùa vụ OCOP
      </h1>

      <div className="mt-3 flex gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabButtons}
      </div>
    </div>
  )
}

