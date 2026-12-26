import type { Table } from '@tanstack/react-table'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from 'lucide-react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface DataTablePaginationProps<TData> {
  table: Table<TData>
  pageSizeOptions?: number[]
  showTotalCount?: boolean
  showPageSizeSelector?: boolean
}

// Thanh phân trang chuẩn tablecn (chọn số dòng/trang + điều hướng đầu/trước/sau/cuối)
export function DataTablePagination<TData>({
  table,
  pageSizeOptions = [5, 10, 20],
  showTotalCount = true,
  showPageSizeSelector = true,
}: DataTablePaginationProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination
  const pageCount = Math.max(1, table.getPageCount())
  const totalRows = table.getFilteredRowModel().rows.length

  const sizeItems = pageSizeOptions.map((size) => (
    <SelectItem key={size} value={String(size)}>
      {size} dòng
    </SelectItem>
  ))

  return (
    <div className="flex flex-col gap-3 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
      {showTotalCount ? (
        <p className="tabular-nums">
          Tổng cộng{' '}
          <strong className="font-semibold text-foreground">{totalRows}</strong>{' '}
          bản ghi
        </p>
      ) : (
        <span />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
        {showPageSizeSelector && (
          <div className="flex items-center gap-2">
            <span>Hiển thị</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => {
                if (value) table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger className="h-8 w-24 rounded-lg border-0 bg-muted/65 px-2.5 text-xs">
                <SelectValue>{pageSize} dòng</SelectValue>
              </SelectTrigger>
              <SelectContent align="end">{sizeItems}</SelectContent>
            </Select>
          </div>
        )}

        <span className="font-medium text-foreground tabular-nums">
          Trang {pageIndex + 1} / {pageCount}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.setPageIndex(0)}
            aria-label="Trang đầu"
            className="grid size-8 cursor-pointer place-items-center rounded-lg bg-muted/65 text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsLeftIcon className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            aria-label="Trang trước"
            className="grid size-8 cursor-pointer place-items-center rounded-lg bg-muted/65 text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeftIcon className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            aria-label="Trang sau"
            className="grid size-8 cursor-pointer place-items-center rounded-lg bg-muted/65 text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRightIcon className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.setPageIndex(pageCount - 1)}
            aria-label="Trang cuối"
            className="grid size-8 cursor-pointer place-items-center rounded-lg bg-muted/65 text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsRightIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

