import { PlusIcon, SearchIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import type { EmailCampaignTabFilter } from '../../../types/emailCampaign.types'

const CAMPAIGN_STATUS_TABS: { value: EmailCampaignTabFilter; label: string }[] =
  [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'DRAFT', label: 'Bản nháp' },
    { value: 'SCHEDULED', label: 'Đã hẹn giờ' },
    { value: 'SENDING', label: 'Đang gửi' },
    { value: 'COMPLETED', label: 'Hoàn tất' },
    { value: 'CANCELLED', label: 'Đã hủy' },
  ]

interface EmailCampaignFilterBarProps {
  totalCount: number
  tabFilter: EmailCampaignTabFilter
  searchKeyword: string
  onTabChange: (tab: EmailCampaignTabFilter) => void
  onSearchChange: (keyword: string) => void
  onCreateClick: () => void
}

// Thanh lọc trạng thái, tìm kiếm và nút tạo chiến dịch email mới
export function EmailCampaignFilterBar({
  totalCount,
  tabFilter,
  searchKeyword,
  onTabChange,
  onSearchChange,
  onCreateClick,
}: EmailCampaignFilterBarProps) {
  const tabButtons = CAMPAIGN_STATUS_TABS.map((tab) => {
    const active = tabFilter === tab.value
    const label = tab.value === 'ALL' ? `${tab.label} ${totalCount}` : tab.label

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
            placeholder="Tìm theo tiêu đề, bộ sưu tập..."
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
          <span>Tạo chiến dịch Email</span>
        </Button>
      </div>

      <div className="flex items-center gap-5 overflow-x-auto border-b border-border/50">
        {tabButtons}
      </div>
    </div>
  )
}

