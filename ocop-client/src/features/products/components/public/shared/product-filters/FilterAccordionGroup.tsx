import type { ReactNode } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

interface FilterAccordionGroupProps {
  id: string
  title: string
  isOpen: boolean
  onToggle: () => void
  children: ReactNode
}

// Nhóm bộ lọc đóng/mở dạng accordion trong thanh lọc sản phẩm
export function FilterAccordionGroup({
  id,
  title,
  isOpen,
  onToggle,
  children,
}: FilterAccordionGroupProps) {
  const reduce = !!useReducedMotion()

  return (
    <div className="border-b border-border py-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={id}
        className="flex w-full cursor-pointer items-center justify-between text-left text-sm font-semibold text-foreground outline-none focus-visible:text-primary"
      >
        <span>{title}</span>
        <ChevronDownIcon
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="filter-group-body"
            id={id}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

