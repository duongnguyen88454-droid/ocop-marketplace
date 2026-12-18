import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

export interface TablePaginationProps {
  page: number
  limit: number
  total: number
  itemLabel: string
  onPageChange: (nextPage: number) => void
}

// Thanh phân trang dùng chung cho tất cả các bảng dữ liệu (Admin & Seller)
export function TablePagination({
  page,
  limit,
  total,
  itemLabel,
  onPageChange,
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1
  const endItem = Math.min(page * limit, total)

  return (
    <div className="flex shrink-0 flex-col items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-2.5 text-sm sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Hiển thị <span className="font-medium text-foreground">{startItem}</span>–
        <span className="font-medium text-foreground">{endItem}</span> trên tổng{' '}
        <span className="font-medium text-foreground">{total}</span> {itemLabel}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="gap-1"
        >
          <ChevronLeftIcon className="size-4" />
          <span>Trước</span>
        </Button>

        <span className="px-2 text-xs font-medium text-foreground">
          Trang {page} / {totalPages}
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="gap-1"
        >
          <span>Sau</span>
          <ChevronRightIcon className="size-4" />
        </Button>
      </div>
    </div>
  )
}

