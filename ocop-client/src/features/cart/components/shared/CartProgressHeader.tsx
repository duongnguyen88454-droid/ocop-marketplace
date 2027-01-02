import { Fragment } from 'react'
import { CheckIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { CheckoutStepper } from '../../hooks/useCheckoutFlow'

interface CartProgressHeaderProps {
  stepper: CheckoutStepper
  locked?: boolean
}

// Thanh tiến trình 3 bước thanh toán chạy trên @stepperize/react (Thông tin nhận hàng -> Thanh toán -> Hoàn tất)
export function CartProgressHeader({
  stepper,
  locked,
}: CartProgressHeaderProps) {
  const isConfirmed = stepper.current.id === 'confirmed'

  const stepItems = stepper.steps.map((step, index) => {
    const state = stepper.state(step.id)
    const isComplete = state === 'complete' || (isConfirmed && index < 2)
    const isCurrent = state === 'current'
    const isClickable =
      !locked &&
      !isConfirmed &&
      !isCurrent &&
      state === 'complete' &&
      stepper.canGoTo(step.id)
    const isLast = index === stepper.steps.length - 1

    return (
      <Fragment key={step.id}>
        <li className="flex items-center gap-1 sm:gap-2.5">
          <button
            type="button"
            disabled={!isClickable}
            onClick={() => {
              if (isClickable) void stepper.goTo(step.id)
            }}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'group flex items-center gap-1 sm:gap-2.5 text-left transition-colors',
              isClickable ? 'cursor-pointer' : 'cursor-default',
            )}
          >
            <span
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-all',
                isComplete && 'bg-primary text-primary-foreground',
                isCurrent &&
                  'bg-primary text-primary-foreground ring-4 ring-primary/15',
                !isComplete &&
                  !isCurrent &&
                  'border border-border bg-card text-muted-foreground',
              )}
            >
              {isComplete ? (
                <CheckIcon className="size-3.5 stroke-[2.5]" />
              ) : (
                index + 1
              )}
            </span>

            <span
              className={cn(
                'text-xs sm:whitespace-nowrap transition-colors sm:text-sm',
                isCurrent
                  ? 'font-semibold text-foreground'
                  : isComplete
                    ? 'font-medium text-foreground group-hover:text-primary'
                    : 'font-medium text-muted-foreground',
              )}
            >
              {step.title}
            </span>
          </button>
        </li>

        {!isLast && (
          <li
            aria-hidden="true"
            className={cn(
              'h-px flex-1 transition-colors',
              isComplete ? 'bg-primary' : 'bg-border',
            )}
          />
        )}
      </Fragment>
    )
  })

  return (
    <nav
      aria-label="Tiến trình thanh toán"
      className="rounded-xl bg-card px-5 py-4 shadow-xs"
    >
      <ol className="flex items-center gap-1 sm:gap-4">{stepItems}</ol>
    </nav>
  )
}
