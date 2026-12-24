import { motion, useReducedMotion } from 'motion/react'

import type { CartFlowStep } from '../../hooks/useCartFlow'

const STEP_LABELS: Record<CartFlowStep, string> = {
  1: 'Giỏ hàng sỉ',
  2: 'Xác nhận đặt hàng',
  3: 'Đặt hàng thành công',
}

interface CartProgressHeaderProps {
  step: CartFlowStep
}

// Thanh tiến trình 3 bước ở đầu trang Giỏ hàng & Đặt hàng
export function CartProgressHeader({ step }: CartProgressHeaderProps) {
  const reduce = !!useReducedMotion()

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {STEP_LABELS[step]}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <span
          aria-live="polite"
          className="text-xs font-medium text-muted-foreground sm:text-sm"
        >
          Bước {step} / 3
        </span>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step}
          aria-label="Tiến trình đặt hàng"
          className="h-2 w-36 overflow-hidden rounded-full bg-border"
        >
          <motion.div
            initial={false}
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
            }
            className="h-full rounded-full bg-primary"
          />
        </div>
      </div>
    </div>
  )
}

