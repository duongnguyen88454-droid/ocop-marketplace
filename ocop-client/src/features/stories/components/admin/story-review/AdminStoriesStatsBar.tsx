import {
  ArchiveIcon,
  BookOpenIcon,
  ClockIcon,
  GlobeIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { AdminStoriesStats } from '../../../hooks/admin/useAdminStories'

interface AdminStoriesStatsBarProps {
  stats: AdminStoriesStats
}

// Thanh thống kê nhanh câu chuyện HTX cho Admin (chỉ hiển thị thông tin, không viền)
export function AdminStoriesStatsBar({ stats }: AdminStoriesStatsBarProps) {
  const statItems = [
    {
      key: 'TOTAL',
      label: 'Tổng câu chuyện',
      value: String(stats.total),
      icon: BookOpenIcon,
      iconClass: 'text-slate-600',
      valueClass: 'text-foreground',
    },
    {
      key: 'PENDING',
      label: 'Cần kiểm duyệt',
      value: String(stats.pending),
      icon: ClockIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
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
      key: 'OTHER',
      label: 'Cần sửa / Đã ẩn',
      value: String(stats.rejectedOrArchived),
      icon: ArchiveIcon,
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
