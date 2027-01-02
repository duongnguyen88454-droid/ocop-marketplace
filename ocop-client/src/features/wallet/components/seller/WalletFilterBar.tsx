import { RotateCcw } from 'lucide-react'
import { SearchBar } from '@/components/common'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { useWalletFilters } from '../../hooks/useWalletFilters'

export function WalletFilterBar({
  controls,
  placeholder,
  options,
}: {
  controls: ReturnType<typeof useWalletFilters>['controls']
  placeholder: string
  options: { key: string; label: string; labels: Record<string, string> }[]
}) {
  const { keyword, search, filters, select, reset } = controls
  const active = Boolean(keyword || Object.values(filters).some(Boolean))
  const selectors = options.map(({ key, label, labels }) => {
    const items = [
      { value: '', label },
      ...Object.entries(labels).map(([value, label]) => ({ value, label })),
    ]
    const choices = items.map((item) => (
      <SelectItem key={item.value} value={item.value}>
        {item.label}
      </SelectItem>
    ))
    return (
      <Select
        key={key}
        items={items}
        value={filters[key] ?? ''}
        onValueChange={(value) => select(key, value ?? '')}
      >
        <SelectTrigger
          aria-label={label}
          className="h-9 min-w-32 flex-1 @[44rem]:flex-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start" alignItemWithTrigger={false}>
          {choices}
        </SelectContent>
      </Select>
    )
  })
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
      <SearchBar
        value={keyword}
        onValueChange={search}
        placeholder={placeholder}
        enableShortcut={false}
        shortcut=""
        className="@[44rem]:max-w-72 @[44rem]:flex-1 [&>div]:rounded-lg [&>div]:bg-card"
      />
      {selectors}
      {active && (
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Xóa bộ lọc"
          title="Xóa bộ lọc"
          onClick={reset}
        >
          <RotateCcw />
        </Button>
      )}
    </div>
  )
}
