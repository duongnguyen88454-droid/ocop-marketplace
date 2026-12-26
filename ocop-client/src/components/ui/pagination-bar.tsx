import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

export interface PaginationBarProps {
  currentPage: number
  totalPages: number
  onPageChange: (nextPage: number) => void
  ariaLabel?: string
  className?: string
}

// Thanh phân trang đồng bộ phong cách tablecn (Trang X / Y + 4 nút « ‹ › » không viền nặng) dùng chung toàn app
export function PaginationBar({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel = 'Phân trang',
  className,
}: PaginationBarProps) {
  if (totalPages <= 1) return null

  const canPrev = currentPage > 1
  const canNext = currentPage < totalPages

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        'flex items-center justify-end gap-4 text-xs text-muted-foreground',
        className,
      )}
    >
      <span className="font-medium text-foreground tabular-nums">
        Trang {currentPage} / {totalPages}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange(1)}
          aria-label="Trang đầu"
          className="grid size-8 cursor-pointer place-items-center rounded-lg bg-card text-foreground shadow-xs transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronsLeftIcon className="size-3.5" />
        </button>

        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          aria-label="Trang trước"
          className="grid size-8 cursor-pointer place-items-center rounded-lg bg-card text-foreground shadow-xs transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeftIcon className="size-3.5" />
        </button>

        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          aria-label="Trang sau"
          className="grid size-8 cursor-pointer place-items-center rounded-lg bg-card text-foreground shadow-xs transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRightIcon className="size-3.5" />
        </button>

        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange(totalPages)}
          aria-label="Trang cuối"
          className="grid size-8 cursor-pointer place-items-center rounded-lg bg-card text-foreground shadow-xs transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronsRightIcon className="size-3.5" />
        </button>
      </div>
    </nav>
  )
}
