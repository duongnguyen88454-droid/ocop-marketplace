import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const tones = ['text-primary', 'text-sky-700', 'text-slate-600', 'text-amber-700']
export function DashboardStatsBar({
  items,
}: {
  items: { title: string; value: string; hint: string; icon: LucideIcon }[]
}) {
  const cards = items.map(({ title, value, hint, icon: Icon }, index) => (
    <div key={title} className="flex min-w-0 flex-col items-start rounded-xl bg-muted/45 px-4 py-3">
      <Icon className={cn('size-4', tones[index])} />
      <span className="mt-2 text-xs font-medium text-muted-foreground">{title}</span>
      <span
        className={cn('mt-1 max-w-full text-xl font-bold tabular-nums wrap-anywhere', tones[index])}
      >
        {value}
      </span>
      <span className="mt-1 text-xs text-muted-foreground">{hint}</span>
    </div>
  ))
  return (
    <div className="grid grid-cols-1 gap-3 @min-[21rem]:grid-cols-2 @min-[53rem]:grid-cols-4">
      {cards}
    </div>
  )
}
