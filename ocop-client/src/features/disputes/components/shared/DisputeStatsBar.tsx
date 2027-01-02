import { SearchIcon, CheckCircle2Icon, ClockIcon, ScaleIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface DisputeStatsBarProps {
  stats: {
    total: number
    open: number
    underReview: number
    resolved: number
  }
}

// Thanh chỉ số nhanh tổng quan tình trạng khiếu nại ODR
export function DisputeStatsBar({ stats }: DisputeStatsBarProps) {
  const items = [
    {
      label: 'Tổng khiếu nại',
      value: stats.total,
      icon: ScaleIcon,
      iconClass: 'text-slate-600',
      valueClass: 'text-foreground',
    },
    {
      label: 'Mới mở',
      value: stats.open,
      icon: ClockIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
    },
    {
      label: 'Đang xem xét',
      value: stats.underReview,
      icon: SearchIcon,
      iconClass: 'text-sky-600',
      valueClass: 'text-sky-700',
    },
    {
      label: 'Đã phân xử',
      value: stats.resolved,
      icon: CheckCircle2Icon,
      iconClass: 'text-primary',
      valueClass: 'text-primary',
    },
  ]

  const cards = items.map((item) => {
    const Icon = item.icon
    return (
      <div
        key={item.label}
        className="flex flex-col items-start rounded-xl bg-muted/45 px-4 py-3 text-left"
      >
        <Icon className={cn('size-4', item.iconClass)} />
        <span className="mt-2 text-xs font-medium text-muted-foreground">{item.label}</span>
        <span className={cn('mt-1 text-xl font-bold tabular-nums', item.valueClass)}>
          {item.value}
        </span>
      </div>
    )
  })

  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{cards}</div>
}
