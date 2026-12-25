import type { ReactNode } from 'react'
import { flexRender } from '@tanstack/react-table'
import type { Table as TanStackTable } from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

import { DataTablePagination } from './DataTablePagination'
import type { ResponsiveColumnMeta } from './ResponsiveDataTable'

interface DataTableProps<TData> {
  table: TanStackTable<TData>
  toolbar?: ReactNode
  emptyState?: ReactNode
  showPagination?: boolean
  showTotalCount?: boolean
  showPageSizeSelector?: boolean
  pageSizeOptions?: number[]
  className?: string
}

// Khung bảng chuẩn kiến trúc tablecn (chạy trên @tanstack/react-table v8 + Base UI, tự thích ứng Desktop Table & Mobile Cards)
export function DataTable<TData>({
  table,
  toolbar,
  emptyState,
  showPagination = true,
  showTotalCount = true,
  showPageSizeSelector = true,
  pageSizeOptions,
  className,
}: DataTableProps<TData>) {
  const rows = table.getRowModel().rows

  const headerRows = table.getHeaderGroups().map((headerGroup) => {
    const headerCells = headerGroup.headers.map((header) => {
      const meta = header.column.columnDef.meta as
        | ResponsiveColumnMeta
        | undefined

      return (
        <TableHead
          key={header.id}
          className={cn(
            'h-11 px-4 text-left text-xs font-semibold text-foreground/80',
            meta?.headerClassName,
          )}
        >
          {header.isPlaceholder
            ? null
            : flexRender(header.column.columnDef.header, header.getContext())}
        </TableHead>
      )
    })

    return (
      <TableRow key={headerGroup.id} className="border-0 hover:bg-transparent">
        {headerCells}
      </TableRow>
    )
  })

  const bodyRows = rows.map((row) => {
    const cells = row.getVisibleCells().map((cell, cellIndex) => {
      const meta = cell.column.columnDef.meta as
        | ResponsiveColumnMeta
        | undefined
      const header = cell.column.columnDef.header
      const label =
        meta?.mobileLabel ?? (typeof header === 'string' ? header : undefined)
      const isPrimary = cellIndex === 0
      const renderedCell = flexRender(
        cell.column.columnDef.cell,
        cell.getContext(),
      )

      return (
        <TableCell
          key={cell.id}
          data-label={label}
          className={cn(
            'whitespace-normal @[48rem]:table-cell @[48rem]:px-4 @[48rem]:py-3.5 @[48rem]:whitespace-nowrap',
            isPrimary
              ? 'block p-0 pb-2 text-sm font-medium @[48rem]:font-normal'
              : 'flex items-center justify-between gap-4 px-0 py-1.5 before:shrink-0 before:content-[attr(data-label)] before:text-xs before:font-medium before:text-muted-foreground @[48rem]:before:content-none',
            meta?.cellClassName,
          )}
        >
          {isPrimary ? (
            renderedCell
          ) : (
            <div className="min-w-0 text-right @[48rem]:text-left">
              {renderedCell}
            </div>
          )}
        </TableCell>
      )
    })

    return (
      <TableRow
        key={row.id}
        className="block rounded-xl bg-background/75 p-4 hover:bg-background/90 @[48rem]:table-row @[48rem]:rounded-none @[48rem]:border-b @[48rem]:border-border/50 @[48rem]:bg-transparent @[48rem]:p-0 @[48rem]:hover:bg-muted/35 @[48rem]:last:border-b-0"
      >
        {cells}
      </TableRow>
    )
  })

  return (
    <div className={cn('space-y-3', className)}>
      {toolbar}

      {rows.length === 0 && emptyState ? (
        emptyState
      ) : (
        <div className="overflow-hidden rounded-xl bg-card shadow-xs">
          <div className="@container w-full">
            <Table className="block @[48rem]:table @[48rem]:table-fixed">
              <TableHeader className="hidden border-b border-primary/15 bg-primary/12 @[48rem]:table-header-group">
                {headerRows}
              </TableHeader>
              <TableBody className="block space-y-2.5 p-3 @[48rem]:table-row-group @[48rem]:space-y-0 @[48rem]:p-0">
                {bodyRows}
              </TableBody>
            </Table>
          </div>

          {showPagination && (
            <DataTablePagination
              table={table}
              pageSizeOptions={pageSizeOptions}
              showTotalCount={showTotalCount}
              showPageSizeSelector={showPageSizeSelector}
            />
          )}
        </div>
      )}
    </div>
  )
}

