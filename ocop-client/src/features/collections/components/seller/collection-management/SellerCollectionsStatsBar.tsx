import {
  CalendarCheck2Icon,
  CheckCircle2Icon,
  ClockIcon,
  MegaphoneIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { SellerCollectionsStats } from '../../../hooks/useSellerCollections'

interface SellerCollectionsStatsBarProps {
  stats: SellerCollectionsStats
}

// Thanh thống kê nhanh chiến dịch mùa vụ dành cho Seller/HTX
export function SellerCollectionsStatsBar({
  stats,
}: SellerCollectionsStatsBarProps) {
  const statItems = [
    {
      key: 'TOTAL',
      label: 'Chiến dịch hiện có',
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
      key: 'PENDING',
      label: 'SP đang chờ duyệt',
      value: String(stats.pendingProducts),
      icon: ClockIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
    },
    {
      key: 'APPROVED',
      label: 'SP đã tham gia',
      value: String(stats.approvedProducts),
      icon: CheckCircle2Icon,
      iconClass: 'text-primary',
      valueClass: 'text-primary',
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

