import { PlusIcon, SearchIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import type { AdminCollectionTabFilter } from '../../../types/collection.types'

const COLLECTION_STATUS_TABS: {
  value: AdminCollectionTabFilter
  label: string
}[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'UPCOMING', label: 'Chưa mở ĐK' },
  { value: 'OPEN', label: 'Mở đăng ký' },
  { value: 'SCHEDULED', label: 'Chờ lên sóng' },
  { value: 'LIVE', label: 'Đang chạy' },
  { value: 'ENDED', label: 'Đã kết thúc' },
  { value: 'DISABLED', label: 'Đã tắt' },
]

interface AdminCollectionsFilterBarProps {
  totalCount: number
  tabFilter: AdminCollectionTabFilter
  searchKeyword: string
  onTabChange: (tab: AdminCollectionTabFilter) => void
  onSearchChange: (keyword: string) => void
  onCreateClick: () => void
}

// Thanh bộ lọc 7 trạng thái vòng đời + ô tìm kiếm + nút tạo bộ sưu tập mới
export function AdminCollectionsFilterBar({
  totalCount,
  tabFilter,
  searchKeyword,
  onTabChange,
  onSearchChange,
  onCreateClick,
}: AdminCollectionsFilterBarProps) {
  const tabButtons = COLLECTION_STATUS_TABS.map((tab) => {
    const active = tabFilter === tab.value
    const label =
      tab.value === 'ALL' ? `${tab.label} ${totalCount}` : tab.label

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchKeyword}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên sự kiện, dịp lễ..."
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

        <Button
          type="button"
          size="sm"
          className="h-9 rounded-xl px-4"
          onClick={onCreateClick}
        >
          <PlusIcon className="size-4" />
          <span>Tạo bộ sưu tập mới</span>
        </Button>
      </div>

      <div className="flex items-center gap-5 overflow-x-auto border-b border-border/50">
        {tabButtons}
      </div>
    </div>
  )
}

