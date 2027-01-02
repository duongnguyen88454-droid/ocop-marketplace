import { cn } from '@/lib/utils'

import type { ForgotPasswordStep } from '../../types/auth.types'

interface ForgotPasswordStepIndicatorProps {
  currentStep: ForgotPasswordStep
}

const STEP_META: { id: ForgotPasswordStep; label: string }[] = [
  { id: 'email', label: 'Xác nhận email' },
  { id: 'otp', label: 'Nhập mã OTP' },
  { id: 'reset', label: 'Đặt mật khẩu mới' },
]

// Thanh tiến trình 3 đoạn tinh gọn cho luồng khôi phục mật khẩu
export function ForgotPasswordStepIndicator({
  currentStep,
}: ForgotPasswordStepIndicatorProps) {
  const activeIndex = STEP_META.findIndex((item) => item.id === currentStep)
  const activeStep = STEP_META[activeIndex] ?? STEP_META[0]

  const progressBars = STEP_META.map((item, index) => (
    <span
      key={item.id}
      className={cn(
        'h-1 flex-1 rounded-xs transition-colors duration-300',
        index <= activeIndex ? 'bg-primary' : 'bg-border',
      )}
    />
  ))

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-primary">
          Bước {activeIndex + 1} / {STEP_META.length}
        </span>
        <span className="text-muted-foreground">{activeStep.label}</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={activeIndex + 1}
        aria-valuemin={1}
        aria-valuemax={STEP_META.length}
        aria-label={activeStep.label}
        className="flex gap-2"
      >
        {progressBars}
      </div>
    </div>
  )
}
