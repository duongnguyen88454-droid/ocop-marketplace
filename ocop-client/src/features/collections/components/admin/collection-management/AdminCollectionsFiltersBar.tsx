import { PlusIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

import type { AdminCollectionTabFilter } from '../../../hooks/useAdminCollections'

const ADMIN_COLLECTION_TABS: {
  value: AdminCollectionTabFilter
  label: string
}[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'OPEN', label: 'Mở đăng ký' },
  { value: 'UPCOMING', label: 'Sắp diễn ra' },
  { value: 'LIVE', label: 'Đang chạy' },
  { value: 'ENDED', label: 'Đã kết thúc' },
  { value: 'DISABLED', label: 'Đã tắt / Nháp' },
]

interface AdminCollectionsFiltersBarProps {
  totalCount: number
  tabFilter: AdminCollectionTabFilter
  onTabChange: (tab: AdminCollectionTabFilter) => void
}

// Thanh tiêu đề, nút tạo chiến dịch mới và hàng tab lọc trạng thái
export function AdminCollectionsFiltersBar({
  totalCount,
  tabFilter,
  onTabChange,
}: AdminCollectionsFiltersBarProps) {
  const tabButtons = ADMIN_COLLECTION_TABS.map((tab) => {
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Quản lý bộ sưu tập dịp lễ
        </h1>

        <Link
          to="/admin/collections/new"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
        >
          <PlusIcon className="size-4" />
          <span>Tạo bộ sưu tập mới</span>
        </Link>
      </div>

      <div className="mt-3 flex gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabButtons}
      </div>
    </div>
  )
}

