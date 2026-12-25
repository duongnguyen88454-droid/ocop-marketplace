import { CheckIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface CartCircleCheckboxProps {
  checked: boolean
  disabled?: boolean
  ariaLabel: string
  onChange: () => void
}

// Checkbox hình tròn tối giản dùng chung cho Chọn tất cả, nhóm HTX và từng sản phẩm trong giỏ
export function CartCircleCheckbox({
  checked,
  disabled = false,
  ariaLabel,
  onChange,
}: CartCircleCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        'grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        checked
          ? 'border-foreground bg-foreground text-background'
          : 'border-muted-foreground/40 bg-card text-transparent hover:border-foreground/70',
      )}
    >
      <CheckIcon className="size-3 stroke-[2.75]" />
    </button>
  )
}

