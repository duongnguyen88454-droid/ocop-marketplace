import type { Table } from '@tanstack/react-table'
import { SlidersHorizontalIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import type { ResponsiveColumnMeta } from './ResponsiveDataTable'

interface DataTableViewOptionsProps<TData> {
  table: Table<TData>
}

// Nút bật/tắt hiển thị các cột chuẩn tablecn (View Options)
export function DataTableViewOptions<TData>({
  table,
}: DataTableViewOptionsProps<TData>) {
  const hideableColumns = table
    .getAllColumns()
    .filter(
      (column) =>
        typeof column.accessorFn !== 'undefined' && column.getCanHide(),
    )

  if (hideableColumns.length === 0) return null

  const columnItems = hideableColumns.map((column) => {
    const meta = column.columnDef.meta as ResponsiveColumnMeta | undefined
    const label =
      meta?.mobileLabel ??
      (typeof column.columnDef.header === 'string'
        ? column.columnDef.header
        : column.id)

    return (
      <DropdownMenuCheckboxItem
        key={column.id}
        checked={column.getIsVisible()}
        onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
        className="cursor-pointer"
      >
        {label}
      </DropdownMenuCheckboxItem>
    )
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="h-9 cursor-pointer gap-1.5 rounded-lg bg-muted/65 px-3 text-xs font-medium text-foreground hover:bg-muted"
          />
        }
      >
        <SlidersHorizontalIcon className="size-3.5" />
        <span>Cột hiển thị</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Tùy chỉnh cột</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {columnItems}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

