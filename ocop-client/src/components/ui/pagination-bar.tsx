import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface PaginationBarProps {
  currentPage: number
  totalPages: number
  onPageChange: (nextPage: number) => void
  ariaLabel?: string
  className?: string
}

// Thanh phân trang dạng số (< 1 2 3 >) dùng chung cho các danh sách công khai (Sản phẩm, Gian hàng HTX, Đơn hàng...)
export function PaginationBar({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel = 'Phân trang',
  className,
}: PaginationBarProps) {
  if (totalPages <= 1) return null

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1)
  const pageButtons = pageNumbers.map((pageNumber) => {
    const isActive = pageNumber === currentPage
    return (
      <button
        key={pageNumber}
        type="button"
        onClick={() => onPageChange(pageNumber)}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'grid size-9 cursor-pointer place-items-center rounded-lg border text-sm font-medium tabular-nums transition-colors',
          isActive
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-card text-foreground hover:border-primary/40 hover:text-primary',
        )}
      >
        {pageNumber}
      </button>
    )
  })

  return (
    <nav
      aria-label={ariaLabel}
      className={cn('flex items-center justify-center gap-1.5', className)}
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        aria-label="Trang trước"
        className="grid size-9 cursor-pointer place-items-center rounded-lg border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeftIcon className="size-4" />
      </button>

      {pageButtons}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        aria-label="Trang sau"
        className="grid size-9 cursor-pointer place-items-center rounded-lg border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </nav>
  )
}

