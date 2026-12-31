import {
  CalendarClockIcon,
  ClipboardCheckIcon,
  FlameIcon,
  MailIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { AdminCollectionsStats } from '../../../types/collection.types'

interface MarketingPulseBarProps {
  stats: AdminCollectionsStats
}

// Thanh tổng quan nhanh (Pulse Bar) đầu trang Hub Quảng bá sản phẩm (/admin/marketing)
export function MarketingPulseBar({ stats }: MarketingPulseBarProps) {
  const pulseItems = [
    {
      key: 'LIVE',
      label: 'Đang chạy trên Hero Banner',
      value: String(stats.live),
      icon: FlameIcon,
      iconClass: 'text-primary',
      valueClass: 'text-primary',
    },
    {
      key: 'OPEN',
      label: 'Đang mở HTX đăng ký',
      value: String(stats.open),
      icon: CalendarClockIcon,
      iconClass: 'text-sky-600',
      valueClass: 'text-sky-700',
    },
    {
      key: 'PENDING',
      label: 'Sản phẩm HTX chờ duyệt',
      value: String(stats.pendingProducts),
      icon: ClipboardCheckIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
    },
    {
      key: 'EMAIL',
      label: 'Chiến dịch Email theo mùa',
      value: 'Sắp mở',
      icon: MailIcon,
      iconClass: 'text-muted-foreground',
      valueClass: 'text-muted-foreground text-base',
    },
  ]

  const cards = pulseItems.map((item) => {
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

