import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export interface ResponsiveColumnMeta {
  headerClassName?: string
  cellClassName?: string
  mobileLabel?: string
}

export interface ResponsiveDataTableProps<TData, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  getRowId?: (originalRow: TData, index: number) => string
  rowClassName?: string
}

// Bảng dữ liệu responsive theo pattern Mobile Cards Table (@container):
// - Màn hình >= 768px (container): hiển thị dạng bảng chuẩn (desktop)
// - Màn hình < 768px (container): tự chuyển mỗi hàng thành 1 thẻ (card) có nhãn cột cho điện thoại
export function ResponsiveDataTable<TData, TValue = unknown>({
  columns,
  data,
  getRowId,
  rowClassName,
}: ResponsiveDataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
  })

  const headerRows = table.getHeaderGroups().map((headerGroup) => {
    const headerCells = headerGroup.headers.map((header) => {
      const meta = header.column.columnDef.meta as
        | ResponsiveColumnMeta
        | undefined

      return (
        <TableHead
          key={header.id}
          className={cn('px-5 py-4 font-medium', meta?.headerClassName)}
        >
          {header.isPlaceholder
            ? null
            : flexRender(header.column.columnDef.header, header.getContext())}
        </TableHead>
      )
    })

    return <TableRow key={headerGroup.id}>{headerCells}</TableRow>
  })

  const bodyRows = table.getRowModel().rows.map((row) => {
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
            'whitespace-normal @[48rem]:table-cell @[48rem]:px-5 @[48rem]:py-3.5 @[48rem]:whitespace-nowrap',
            isPrimary
              ? 'block p-0 pb-2.5 text-sm font-medium @[48rem]:font-normal'
              : 'flex items-center justify-between gap-4 border-t border-border/60 px-0 py-2 before:shrink-0 before:content-[attr(data-label)] before:text-xs before:font-medium before:text-muted-foreground @[48rem]:border-t-0 @[48rem]:before:content-none',
            meta?.cellClassName,
          )}
        >
          {isPrimary ? (
            renderedCell
          ) : (
            <div className="min-w-0 text-right @[48rem]:[text-align:inherit]">
              {renderedCell}
            </div>
          )}
        </TableCell>
      )
    })

    return (
      <TableRow
        key={row.id}
        className={cn(
          'block rounded-lg border border-border bg-card p-3.5 shadow-xs hover:bg-card @[48rem]:table-row @[48rem]:h-[65px] @[48rem]:rounded-none @[48rem]:border-0 @[48rem]:border-b @[48rem]:bg-transparent @[48rem]:p-0 @[48rem]:shadow-none @[48rem]:odd:bg-background @[48rem]:even:bg-muted/30 @[48rem]:hover:bg-muted/50 @[48rem]:last:border-b-0',
          rowClassName,
        )}
      >
        {cells}
      </TableRow>
    )
  })

  return (
    <div className="@container w-full">
      <Table className="block @[48rem]:table @[48rem]:table-fixed">
        <TableHeader className="sticky top-0 z-10 hidden bg-muted @[48rem]:table-header-group">
          {headerRows}
        </TableHeader>
        <TableBody className="block space-y-3 p-3 @[48rem]:table-row-group @[48rem]:space-y-0 @[48rem]:p-0">
          {bodyRows}
        </TableBody>
      </Table>
    </div>
  )
}

