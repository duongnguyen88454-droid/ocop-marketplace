import { SearchIcon } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import type { AdminSubmissionStatusTab } from '../../../../types/collection.types'

interface AdminSubmissionFilterBarProps {
  statusTab: AdminSubmissionStatusTab
  statusCounts: Record<AdminSubmissionStatusTab, number>
  searchKeyword: string
  onStatusTabChange: (tab: AdminSubmissionStatusTab) => void
  onSearchChange: (keyword: string) => void
}

const STATUS_TABS: Array<{
  value: AdminSubmissionStatusTab
  label: string
}> = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Đã từ chối' },
  { value: 'WITHDRAWN', label: 'HTX đã rút' },
]

// Thanh chuyển 4 nhóm trạng thái kiểm duyệt + ô tìm kiếm nhanh theo sản phẩm hoặc HTX
export function AdminSubmissionFilterBar({
  statusTab,
  statusCounts,
  searchKeyword,
  onStatusTabChange,
  onSearchChange,
}: AdminSubmissionFilterBarProps) {
  const tabButtons = STATUS_TABS.map((tab) => {
    const isActive = statusTab === tab.value
    const count = statusCounts[tab.value]
    return (
      <button
        key={tab.value}
        type="button"
        onClick={() => onStatusTabChange(tab.value)}
        className={cn(
          'relative inline-flex items-center gap-1.5 border-b-2 px-1 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
          isActive
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground',
        )}
      >
        <span>{tab.label}</span>
        <span
          className={cn(
            'rounded-full px-1.5 py-0.5 text-xs tabular-nums',
            isActive
              ? 'bg-primary/10 text-primary'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {count}
        </span>
      </button>
    )
  })

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70">
      <div className="flex items-center gap-5 overflow-x-auto">{tabButtons}</div>

      <div className="relative w-full pb-2 sm:w-72 sm:pb-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchKeyword}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên sản phẩm, HTX..."
          className="h-9 pl-9 text-sm"
        />
      </div>
    </div>
  )
}

