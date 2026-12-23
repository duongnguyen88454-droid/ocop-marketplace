import { XIcon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

export interface ActiveFilterChip {
  key: string
  label: string
  onRemove: () => void
}

interface ActiveFilterChipsProps {
  chips: ActiveFilterChip[]
  onClearAll: () => void
}

// Thanh hiển thị các bộ lọc đang áp dụng kèm nút gỡ từng mục hoặc xóa tất cả
export function ActiveFilterChips({
  chips,
  onClearAll,
}: ActiveFilterChipsProps) {
  const reduce = !!useReducedMotion()

  const chipButtons = chips.map((chip) => (
    <motion.button
      key={chip.key}
      type="button"
      onClick={chip.onRemove}
      initial={reduce ? false : { opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.85 }}
      aria-label={`Bỏ lọc ${chip.label}`}
      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-primary-light px-3 text-xs font-medium text-primary transition-colors hover:bg-primary-light/80"
    >
      <span>{chip.label}</span>
      <XIcon className="size-3.5" />
    </motion.button>
  ))

  return (
    <AnimatePresence initial={false}>
      {chips.length > 0 && (
        <motion.div
          key="active-filter-chips"
          initial={reduce ? false : { height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={reduce ? undefined : { height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <AnimatePresence initial={false}>{chipButtons}</AnimatePresence>

            <button
              type="button"
              onClick={onClearAll}
              className="h-8 cursor-pointer px-2 text-xs font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
            >
              Xóa tất cả
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

