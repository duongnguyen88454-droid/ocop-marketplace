import { XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { ActiveFilterBadge } from '../../types/adminDashboard.types'

interface ActiveFiltersBarProps {
  badges: ActiveFilterBadge[]
  onClearAll?: () => void
}

// Thanh hiển thị các bộ lọc chéo (Cross-filter) đang bật kèm nút X tắt nhanh từng điều kiện
export function ActiveFiltersBar({
  badges,
  onClearAll,
}: ActiveFiltersBarProps) {
  if (badges.length === 0) return null

  const badgeItems = badges.map((badge) => (
    <span
      key={badge.key}
      className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary-light px-3 py-1 text-xs font-medium text-primary"
    >
      <span>{badge.label}</span>
      <button
        type="button"
        onClick={badge.onRemove}
        aria-label={`Bỏ lọc ${badge.label}`}
        className="cursor-pointer rounded-full p-0.5 transition-colors hover:bg-primary/15"
      >
        <XIcon className="size-3" />
      </button>
    </span>
  ))

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">
        Đang lọc:
      </span>
      {badgeItems}
      {onClearAll && badges.length > 1 && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onClearAll}
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          Xóa tất cả
        </Button>
      )}
    </div>
  )
}
