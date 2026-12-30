import {
  CalendarCheck2Icon,
  ClockIcon,
  FlameIcon,
  MegaphoneIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { AdminCollectionsStats } from '../../../hooks/useAdminCollections'

interface AdminCollectionsStatsBarProps {
  stats: AdminCollectionsStats
}

// Thanh thống kê nhanh chiến dịch mùa vụ bên Admin (chỉ hiển thị thông tin, không viền)
export function AdminCollectionsStatsBar({
  stats,
}: AdminCollectionsStatsBarProps) {
  const statItems = [
    {
      key: 'TOTAL',
      label: 'Tổng chiến dịch',
      value: String(stats.total),
      icon: MegaphoneIcon,
      iconClass: 'text-slate-600',
      valueClass: 'text-foreground',
    },
    {
      key: 'OPEN',
      label: 'Đang mở đăng ký',
      value: String(stats.open),
      icon: CalendarCheck2Icon,
      iconClass: 'text-sky-600',
      valueClass: 'text-sky-600',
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
      key: 'PENDING_SP',
      label: 'Sản phẩm chờ duyệt',
      value: String(stats.pendingProducts),
      icon: ClockIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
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

