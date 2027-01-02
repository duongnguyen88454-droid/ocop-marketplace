import {
  CalendarClockIcon,
  CheckCircle2Icon,
  ClockIcon,
  FlameIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { SellerCollectionsStats } from '../../../types/collection.types'

interface SellerCollectionsStatsBarProps {
  stats: SellerCollectionsStats
}

// Thanh 4 thẻ thống kê nhanh cho trang Chiến dịch mùa vụ bên Seller
export function SellerCollectionsStatsBar({
  stats,
}: SellerCollectionsStatsBarProps) {
  const statItems = [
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
      key: 'APPROVED',
      label: 'SP đã được duyệt',
      value: String(stats.myApproved),
      icon: CheckCircle2Icon,
      iconClass: 'text-primary',
      valueClass: 'text-foreground',
    },
    {
      key: 'PENDING',
      label: 'SP đang chờ duyệt',
      value: String(stats.myPending),
      icon: ClockIcon,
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

