import type { ReactNode } from 'react'

import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import { TablePagination } from './TablePagination'

export interface DataTableShellProps {
  isLoading: boolean
  isEmpty: boolean
  loadingText: string
  emptyText: string
  emptyIcon: ReactNode
  page: number
  limit: number
  total: number
  itemLabel: string
  onPageChange: (nextPage: number) => void
  bodyMinHeightClassName?: string
  children: ReactNode
}

// Khung bảng dùng chung: xử lý thống nhất trạng thái loading, trống, làm mờ khi tải lại và phân trang cố định ở đáy
export function DataTableShell({
  isLoading,
  isEmpty,
  loadingText,
  emptyText,
  emptyIcon,
  page,
  limit,
  total,
  itemLabel,
  onPageChange,
  bodyMinHeightClassName = 'min-h-[320px] md:min-h-[570px]',
  children,
}: DataTableShellProps) {
  const renderBody = () => {
    if (isLoading && isEmpty) {
      return (
        <div
          className={cn(
            'flex flex-col items-center justify-center gap-2.5 text-center',
            bodyMinHeightClassName,
          )}
        >
          <Spinner className="size-6 text-primary" />
          <p className="text-sm text-muted-foreground">{loadingText}</p>
        </div>
      )
    }

    if (isEmpty) {
      return (
        <div
          className={cn(
            'flex flex-col items-center justify-center gap-2 text-center',
            bodyMinHeightClassName,
          )}
        >
          <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            {emptyIcon}
          </div>
          <p className="text-sm font-medium text-foreground">{emptyText}</p>
        </div>
      )
    }

    return (
      <div
        className={cn(
          'overflow-x-auto transition-opacity',
          bodyMinHeightClassName,
          isLoading && 'pointer-events-none opacity-60',
        )}
      >
        {children}
      </div>
    )
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border">
      {renderBody()}

      <TablePagination
        page={page}
        limit={limit}
        total={total}
        itemLabel={itemLabel}
        onPageChange={onPageChange}
      />
    </div>
  )
}

