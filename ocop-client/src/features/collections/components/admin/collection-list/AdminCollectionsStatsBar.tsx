import {
  CalendarClockIcon,
  ClipboardCheckIcon,
  FlameIcon,
  LayersIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { AdminCollectionsStats } from '../../../types/collection.types'

interface AdminCollectionsStatsBarProps {
  stats: AdminCollectionsStats
}

// Thanh 4 thẻ thống kê nhanh cho trang Danh sách Bộ sưu tập dịp lễ
export function AdminCollectionsStatsBar({
  stats,
}: AdminCollectionsStatsBarProps) {
  const statItems = [
    {
      key: 'TOTAL',
      label: 'Tổng bộ sưu tập',
      value: String(stats.total),
      icon: LayersIcon,
      iconClass: 'text-slate-600',
      valueClass: 'text-foreground',
    },
    {
      key: 'OPEN',
      label: 'Đang mở đăng ký',
      value: String(stats.open),
      icon: CalendarClockIcon,
      iconClass: 'text-sky-600',
      valueClass: 'text-sky-700',
    },
    {
      key: 'LIVE',
      label: 'Đang chạy trên sàn',
      value: String(stats.live),
      icon: FlameIcon,
      iconClass: 'text-primary',
      valueClass: 'text-primary',
    },
    {
      key: 'PENDING',
      label: 'Sản phẩm chờ duyệt',
      value: String(stats.pendingProducts),
      icon: ClipboardCheckIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
    },
  ]

  const cards = statItems.map((item) => {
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

  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards}</div>
}

