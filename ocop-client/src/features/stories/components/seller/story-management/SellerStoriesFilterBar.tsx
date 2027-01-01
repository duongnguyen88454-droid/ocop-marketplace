import { PlusIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

import type { SellerStoryStatusFilter } from '../../../hooks/seller/useSellerStories'

const STATUS_TABS: { value: SellerStoryStatusFilter; label: string }[] = [
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'PUBLISHED', label: 'Đang hiển thị' },
  { value: 'REJECTED', label: 'Cần sửa' },
  { value: 'ARCHIVED', label: 'Đã ẩn' },
]

interface SellerStoriesFilterBarProps {
  totalCount: number
  statusFilter: SellerStoryStatusFilter
  onStatusChange: (status: SellerStoryStatusFilter) => void
}

// Thanh tiêu đề danh sách + nút tạo câu chuyện mới + hàng tab lọc trạng thái
export function SellerStoriesFilterBar({
  totalCount,
  statusFilter,
  onStatusChange,
}: SellerStoriesFilterBarProps) {
  const tabButtons = STATUS_TABS.map((tab) => {
    const active = statusFilter === tab.value
    const label =
      tab.value === 'ACTIVE' ? `${tab.label} ${totalCount}` : tab.label

    return (
      <button
        key={tab.value}
        type="button"
        onClick={() => onStatusChange(tab.value)}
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
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Danh sách câu chuyện
        </h2>

        <Link
          to="/seller/stories/new"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
        >
          <PlusIcon className="size-4" />
          <span>Viết câu chuyện mới</span>
        </Link>
      </div>

      <div className="mt-3 flex gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabButtons}
      </div>
    </div>
  )
}
