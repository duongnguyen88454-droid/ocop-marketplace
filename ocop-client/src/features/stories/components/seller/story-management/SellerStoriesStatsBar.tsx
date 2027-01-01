import {
  BookOpenIcon,
  ClockIcon,
  FilePenLineIcon,
  GlobeIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { SellerStoriesStats } from '../../../hooks/seller/useSellerStories'

interface SellerStoriesStatsBarProps {
  stats: SellerStoriesStats
  pendingReviewCount: number
  maxPendingReviews: number
}

// Thanh thống kê nhanh số lượng câu chuyện theo trạng thái (chỉ hiển thị thông tin)
export function SellerStoriesStatsBar({
  stats,
  pendingReviewCount,
  maxPendingReviews,
}: SellerStoriesStatsBarProps) {
  const statItems = [
    {
      key: 'ALL',
      label: 'Tổng câu chuyện',
      value: String(stats.total),
      icon: BookOpenIcon,
      iconClass: 'text-slate-600',
      valueClass: 'text-foreground',
    },
    {
      key: 'PUBLISHED',
      label: 'Đang hiển thị',
      value: String(stats.published),
      icon: GlobeIcon,
      iconClass: 'text-primary',
      valueClass: 'text-primary',
    },
    {
      key: 'PENDING',
      label: 'Chờ duyệt',
      value: `${pendingReviewCount || stats.pending}/${maxPendingReviews}`,
      icon: ClockIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
    },
    {
      key: 'REJECTED',
      label: 'Cần chỉnh sửa',
      value: String(stats.rejected),
      icon: FilePenLineIcon,
      iconClass: 'text-rose-600',
      valueClass: 'text-rose-600',
    },
  ]

  const statCards = statItems.map((item) => {
    const Icon = item.icon

    return (
      <div
        key={item.key}
        className="flex flex-col items-start rounded-xl bg-muted/45 px-4 py-3 text-left"
      >
        <Icon className={cn('size-4', item.iconClass)} />
        <span className="mt-2 text-xs font-medium text-muted-foreground">
          {item.label}
        </span>
        <span
          className={cn(
            'mt-1 text-xl font-bold tabular-nums',
            item.valueClass,
          )}
        >
          {item.value}
        </span>
      </div>
    )
  })

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{statCards}</div>
  )
}
