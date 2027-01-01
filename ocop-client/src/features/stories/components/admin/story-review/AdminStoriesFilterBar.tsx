import { cn } from '@/lib/utils'

import type { AdminStoryTabFilter } from '../../../hooks/admin/useAdminStories'

const ADMIN_STORY_TABS: { value: AdminStoryTabFilter; label: string }[] = [
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'PENDING_EDIT', label: 'Có bản sửa' },
  { value: 'PUBLISHED', label: 'Đang hiển thị' },
  { value: 'REJECTED', label: 'Cần sửa' },
  { value: 'ARCHIVED', label: 'Đã ẩn' },
]

interface AdminStoriesFilterBarProps {
  totalCount: number
  tabFilter: AdminStoryTabFilter
  onTabChange: (tab: AdminStoryTabFilter) => void
}

// Thanh tiêu đề và hàng tab gạch chân lọc trạng thái câu chuyện HTX bên Admin
export function AdminStoriesFilterBar({
  totalCount,
  tabFilter,
  onTabChange,
}: AdminStoriesFilterBarProps) {
  const tabButtons = ADMIN_STORY_TABS.map((tab) => {
    const active = tabFilter === tab.value
    const label =
      tab.value === 'ACTIVE' ? `${tab.label} ${totalCount}` : tab.label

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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Kiểm duyệt câu chuyện HTX
        </h1>
      </div>

      <div className="mt-3 flex gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabButtons}
      </div>
    </div>
  )
}
