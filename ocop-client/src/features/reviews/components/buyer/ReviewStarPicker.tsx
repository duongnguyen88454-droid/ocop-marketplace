import { useState } from 'react'
import { StarIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

const RATING_LABELS: Record<number, string> = {
  1: 'Rất không hài lòng',
  2: 'Chưa hài lòng',
  3: 'Bình thường',
  4: 'Hài lòng',
  5: 'Rất hài lòng',
}

interface ReviewStarPickerProps {
  value: number
  onChange: (next: number) => void
  disabled?: boolean
}

// Bộ chọn 1-5 sao tương tác có hiệu ứng hover-preview (lấy cảm hứng từ @reactframe/write-a-review-form)
export function ReviewStarPicker({
  value,
  onChange,
  disabled = false,
}: ReviewStarPickerProps) {
  const reduce = !!useReducedMotion()
  const [hovered, setHovered] = useState(0)
  const activeRating = hovered || value

  const starButtons = [1, 2, 3, 4, 5].map((star) => {
    const filled = star <= activeRating
    return (
      <motion.button
        key={star}
        type="button"
        role="radio"
        aria-checked={value === star}
        aria-label={`${star} sao - ${RATING_LABELS[star]}`}
        disabled={disabled}
        whileHover={reduce || disabled ? undefined : { scale: 1.12 }}
        whileTap={reduce || disabled ? undefined : { scale: 0.94 }}
        onMouseEnter={() => {
          if (!disabled) setHovered(star)
        }}
        onMouseLeave={() => setHovered(0)}
        onFocus={() => {
          if (!disabled) setHovered(star)
        }}
        onBlur={() => setHovered(0)}
        onClick={() => onChange(star)}
        className="cursor-pointer rounded-md p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        <StarIcon
          className={cn(
            'size-8 transition-colors',
            filled
              ? 'fill-[#A6822A] text-[#A6822A]'
              : 'fill-transparent text-border',
          )}
        />
      </motion.button>
    )
  })

  return (
    <div className="flex flex-col items-center gap-1.5 py-1">
      <div
        role="radiogroup"
        aria-label="Chọn mức độ hài lòng từ 1 đến 5 sao"
        className="flex items-center gap-1"
      >
        {starButtons}
      </div>
      <p className="min-h-5 text-xs font-semibold text-foreground">
        {activeRating > 0
          ? `${activeRating}/5 sao · ${RATING_LABELS[activeRating]}`
          : 'Chọn số sao đánh giá'}
      </p>
    </div>
  )
}

