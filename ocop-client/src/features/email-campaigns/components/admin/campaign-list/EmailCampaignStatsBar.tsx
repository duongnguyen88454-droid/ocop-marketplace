import {
  CalendarClockIcon,
  CheckCircle2Icon,
  MailIcon,
  SendIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import type { EmailCampaignStatsSummary } from '../../../types/emailCampaign.types'

interface EmailCampaignStatsBarProps {
  stats: EmailCampaignStatsSummary
}

// Thanh 4 thẻ thống kê nhanh cho trang Danh sách Chiến dịch Email
export function EmailCampaignStatsBar({ stats }: EmailCampaignStatsBarProps) {
  const statItems = [
    {
      key: 'TOTAL',
      label: 'Tổng chiến dịch',
      value: String(stats.total),
      icon: MailIcon,
      iconClass: 'text-slate-600',
      valueClass: 'text-foreground',
    },
    {
      key: 'SCHEDULED',
      label: 'Đang hẹn giờ',
      value: String(stats.scheduled),
      icon: CalendarClockIcon,
      iconClass: 'text-sky-600',
      valueClass: 'text-sky-700',
    },
    {
      key: 'SENDING',
      label: 'Đang gửi nền',
      value: String(stats.sending),
      icon: SendIcon,
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-600',
    },
    {
      key: 'COMPLETED',
      label: 'Đã hoàn tất',
      value: String(stats.completed),
      icon: CheckCircle2Icon,
      iconClass: 'text-primary',
      valueClass: 'text-primary',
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

