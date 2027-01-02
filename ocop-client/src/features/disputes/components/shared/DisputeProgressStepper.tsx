import { CheckIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { DisputeStatus } from '../../types/dispute.types'

const STEPS: { status: DisputeStatus; label: string }[] = [
  { status: 'OPEN', label: 'Mới mở' },
  { status: 'UNDER_REVIEW', label: 'Đang xem xét' },
  { status: 'RESOLVED', label: 'Đã phân xử' },
]

const STEP_INDEX: Record<DisputeStatus, number> = {
  OPEN: 0,
  UNDER_REVIEW: 1,
  RESOLVED: 2,
}

// Thanh tiến trình 3 bước vòng đời khiếu nại ODR (Mới mở -> Đang xem xét -> Đã phân xử)
export function DisputeProgressStepper({ status }: { status: DisputeStatus }) {
  const currentIndex = STEP_INDEX[status]

  const stepItems = STEPS.map((step, index) => {
    const completed = index < currentIndex || (index === 2 && currentIndex === 2)
    const active = index === currentIndex

    return (
      <li key={step.status} className="flex flex-1 items-center gap-2">
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
            completed || active
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {completed ? <CheckIcon className="size-3.5" /> : index + 1}
        </span>
        <span
          className={cn(
            'text-xs font-medium whitespace-nowrap',
            active || completed ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {step.label}
        </span>
        {index < STEPS.length - 1 && (
          <span
            aria-hidden="true"
            className={cn(
              'h-0.5 flex-1 rounded-full',
              index < currentIndex ? 'bg-primary/70' : 'bg-border',
            )}
          />
        )}
      </li>
    )
  })

  return (
    <ol
      aria-label="Tiến trình xử lý khiếu nại"
      className="flex items-center gap-2 rounded-xl bg-muted/40 px-3.5 py-2.5"
    >
      {stepItems}
    </ol>
  )
}
