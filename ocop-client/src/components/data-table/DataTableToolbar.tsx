import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { RotateCcwIcon, SearchIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export interface ToolbarFilterOption {
  value: string
  label: string
}

export interface ToolbarSelectFilter {
  id: string
  ariaLabel: string
  placeholder: string
  value: string
  options: ToolbarFilterOption[]
  onChange: (value: string) => void
  triggerClassName?: string
}

export interface DataTableToolbarProps {
  keyword: string
  searchPlaceholder: string
  onKeywordChange: (keyword: string) => void
  filters?: ToolbarSelectFilter[]
  onSearch: () => void
  onReset: () => void
  isLoading?: boolean
  actions?: ReactNode
  className?: string
}

// Thanh tìm kiếm và bộ lọc dropdown dùng chung cho các bảng quản lý (responsive mobile & desktop)
export function DataTableToolbar({
  keyword,
  searchPlaceholder,
  onKeywordChange,
  filters = [],
  onSearch,
  onReset,
  isLoading = false,
  actions,
  className,
}: DataTableToolbarProps) {
  const handleKeywordInput = (event: ChangeEvent<HTMLInputElement>) => {
    onKeywordChange(event.target.value)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch()
    onKeywordChange('')
  }

  const filterControls = filters.map((filterItem) => {
    const selectItems = filterItem.options.map((option) => (
      <SelectItem key={option.value} value={option.value}>
        {option.label}
      </SelectItem>
    ))

    const currentLabel =
      filterItem.options.find((opt) => opt.value === filterItem.value)?.label ??
      filterItem.placeholder

    return (
      <Select
        key={filterItem.id}
        value={filterItem.value}
        items={filterItem.options}
        onValueChange={(nextValue) => {
          if (typeof nextValue === 'string') {
            filterItem.onChange(nextValue)
          }
        }}
      >
        <SelectTrigger
          aria-label={filterItem.ariaLabel}
          className={cn(
            'w-full bg-background data-[size=default]:h-10 sm:w-auto sm:min-w-44',
            filterItem.triggerClassName,
          )}
        >
          <SelectValue placeholder={filterItem.placeholder}>
            {currentLabel}
          </SelectValue>
        </SelectTrigger>
        <SelectContent align="start" alignItemWithTrigger={false}>
          <SelectGroup>{selectItems}</SelectGroup>
        </SelectContent>
      </Select>
    )
  })

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center',
        className,
      )}
    >
      <div className="relative w-full sm:min-w-60 sm:flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={keyword}
          onChange={handleKeywordInput}
          placeholder={searchPlaceholder}
          className="h-10 w-full bg-background pl-9"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {filterControls}

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={onReset}
            className="h-10 flex-1 gap-1.5 sm:flex-none"
          >
            <RotateCcwIcon className="size-3.5" />
            <span>Xóa lọc</span>
          </Button>

          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={isLoading}
            className="h-10 flex-1 gap-1.5 sm:flex-none"
          >
            <SearchIcon className="size-3.5" />
            <span>Tìm kiếm</span>
          </Button>

          {actions}
        </div>
      </div>
    </form>
  )
}

