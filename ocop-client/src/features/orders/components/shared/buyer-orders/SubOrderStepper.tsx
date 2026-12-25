import { Fragment } from 'react'
import { defineStepper } from '@stepperize/react'
import { CheckIcon } from 'lucide-react'

import type { SubOrderStatus } from '@/features/orders/types/order.types'
import { cn } from '@/lib/utils'

const subOrderStepper = defineStepper([
  { id: 'PENDING', title: 'Chờ xác nhận' },
  { id: 'CONFIRMED', title: 'Đã xác nhận' },
  { id: 'SHIPPING', title: 'Đang giao' },
  { id: 'DELIVERED', title: 'Đã giao' },
])

type ActiveStepId = 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED'

function toActiveStepId(status: SubOrderStatus): ActiveStepId | null {
  if (
    status === 'PENDING' ||
    status === 'CONFIRMED' ||
    status === 'SHIPPING' ||
    status === 'DELIVERED'
  ) {
    return status
  }
  return null
}

interface SubOrderStepperProps {
  status: SubOrderStatus
}

// Thanh tiến trình 4 bước xử lý của từng đơn con (dùng @stepperize/react)
export function SubOrderStepper({ status }: SubOrderStepperProps) {
  const activeId = toActiveStepId(status)
  const stepper = subOrderStepper.useStepper({
    step: activeId ?? 'PENDING',
  })

  if (!activeId) return null

  const currentIndex = stepper.steps.findIndex((s) => s.id === activeId)

  const stepNodes = stepper.steps.map((step, index) => {
    const isCompleted =
      index < currentIndex || (activeId === 'DELIVERED' && index === currentIndex)
    const isCurrent = index === currentIndex && activeId !== 'DELIVERED'
    const isLast = index === stepper.steps.length - 1

    return (
      <Fragment key={step.id}>
        <li className="flex items-center gap-2">
          <span
            className={cn(
              'grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors',
              isCompleted && 'bg-primary text-primary-foreground',
              isCurrent &&
                'bg-primary text-primary-foreground ring-4 ring-primary/15',
              !isCompleted &&
                !isCurrent &&
                'border border-border bg-card text-muted-foreground',
            )}
          >
            {isCompleted ? (
              <CheckIcon className="size-3 stroke-[2.75]" />
            ) : (
              index + 1
            )}
          </span>

          <span
            className={cn(
              'text-xs whitespace-nowrap',
              isCurrent || isCompleted
                ? 'font-medium text-foreground'
                : 'text-muted-foreground',
            )}
          >
            {step.title}
          </span>
        </li>

        {!isLast && (
          <li
            aria-hidden="true"
            className={cn(
              'h-px flex-1',
              index < currentIndex ? 'bg-primary' : 'bg-border',
            )}
          />
        )}
      </Fragment>
    )
  })

  return (
    <ol
      aria-label="Tiến trình giao hàng đơn con"
      className="flex items-center gap-2 overflow-x-auto rounded-xl bg-muted/45 px-3.5 py-2.5 sm:gap-3"
    >
      {stepNodes}
    </ol>
  )
}

