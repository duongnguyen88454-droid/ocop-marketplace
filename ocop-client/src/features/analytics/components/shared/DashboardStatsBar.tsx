import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

const TONES = [
  'text-primary',
  'text-sky-700',
  'text-amber-700',
  'text-slate-700',
  'text-emerald-700',
  'text-cta',
]

interface DashboardStatCardItem {
  title: string
  value: string
  hint: string
  icon: LucideIcon
  onClick?: () => void
}

// Lưới thẻ KPI tổng quan (hỗ trợ 4 hoặc 6 thẻ, có thể bấm để mở Drawer Drill-down)
export function DashboardStatsBar({
  items,
}: {
  items: DashboardStatCardItem[]
}) {
  const isSixGrid = items.length > 4

  const cards = items.map(({ title, value, hint, icon: Icon, onClick }, index) => {
    const tone = TONES[index % TONES.length]
    const content = (
      <>
        <Icon className={cn('size-4', tone)} />
        <span className="mt-2 text-xs font-medium text-muted-foreground">
          {title}
        </span>
        <span
          className={cn(
            'mt-1 max-w-full text-xl font-bold tabular-nums wrap-anywhere',
            tone,
          )}
        >
          {value}
        </span>
        <span className="mt-1 text-xs text-muted-foreground">{hint}</span>
      </>
    )

    if (onClick) {
      return (
        <button
          key={title}
          type="button"
          onClick={onClick}
          className="flex min-w-0 cursor-pointer flex-col items-start rounded-xl border border-transparent bg-muted/45 px-4 py-3 text-left transition-colors hover:border-border hover:bg-muted/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {content}
        </button>
      )
    }

    return (
      <div
        key={title}
        className="flex min-w-0 flex-col items-start rounded-xl bg-muted/45 px-4 py-3"
      >
        {content}
      </div>
    )
  })

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 @min-[21rem]:grid-cols-2',
        isSixGrid ? '@min-[53rem]:grid-cols-3' : '@min-[53rem]:grid-cols-4',
      )}
    >
      {cards}
    </div>
  )
}
