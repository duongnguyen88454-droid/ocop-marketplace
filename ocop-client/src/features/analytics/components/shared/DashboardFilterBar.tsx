import type { ReactNode } from 'react'
import { RotateCcwIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from '@/components/ui/select'
import {
  getTodayVnDate,
  initialFilters,
  normalizeAnalyticsDateRange,
} from '../../utils/adminDashboard'

export function DashboardSelect({
  label,
  value,
  options,
  onSelect,
  disabled,
}: {
  label: string
  value?: string
  options: { value: string; label: string }[]
  onSelect: (value?: string) => void
  disabled?: boolean
}) {
  const entries = options.map((item) => (
    <SelectItem key={item.value} value={item.value}>
      {item.label}
    </SelectItem>
  ))
  return (
    <Select
      disabled={disabled}
      items={options}
      value={value ?? ''}
      onValueChange={(v) => onSelect(v || undefined)}
    >
      <SelectTrigger
        aria-label={label}
        className="w-full min-w-0 bg-background data-[size=default]:h-10"
      >
        <SelectValue placeholder={label}>
          <span className="truncate">
            {options.find((item) => item.value === (value ?? ''))?.label ?? label}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        className="max-h-72 max-w-[min(24rem,90vw)]"
      >
        <SelectGroup>{entries}</SelectGroup>
      </SelectContent>
    </Select>
  )
}

const channels = [
  { value: '', label: 'Tất cả kênh' },
  { value: 'STORY', label: 'Câu chuyện' },
  { value: 'COLLECTION', label: 'Bộ sưu tập' },
  { value: 'SEARCH', label: 'Tìm kiếm' },
  { value: 'DIRECT', label: 'Trực tiếp' },
  { value: 'QR', label: 'Mã QR' },
]
export function DashboardFilterBar({
  filters,
  set,
  children,
  extraRow,
}: {
  filters: { from: string; to: string; channel?: string }
  set: (v: { from: string; to: string; channel?: string }) => void
  children: ReactNode
  extraRow?: ReactNode
}) {
  const { from, to, channel } = filters
  const today = getTodayVnDate()
  const maxFrom = to < today ? to : today
  const options =
    channel && !channels.some((c) => c.value === channel)
      ? [...channels, { value: channel, label: channel }]
      : channels

  const handleFromChange = (nextValue: string) => {
    const normalized = normalizeAnalyticsDateRange(nextValue, to, 'from', today)
    if (normalized) set({ ...filters, ...normalized })
  }

  const handleToChange = (nextValue: string) => {
    const normalized = normalizeAnalyticsDateRange(from, nextValue, 'to', today)
    if (normalized) set({ ...filters, ...normalized })
  }

  return (
    <div className="space-y-2.5">
      <div className="grid min-w-0 grid-cols-1 items-end gap-2.5 @min-[21rem]:grid-cols-2 @min-[51rem]:grid-cols-[10rem_10rem_minmax(0,1fr)_11rem_auto]">
        <label className="grid min-w-0 gap-1.5 text-xs font-medium">
          Từ ngày
          <Input
            type="date"
            className="h-10 min-w-0 bg-background"
            value={from}
            max={maxFrom}
            onChange={(e) => handleFromChange(e.target.value)}
          />
        </label>
        <label className="grid min-w-0 gap-1.5 text-xs font-medium">
          Đến ngày
          <Input
            type="date"
            className="h-10 min-w-0 bg-background"
            value={to}
            min={from}
            max={today}
            onChange={(e) => handleToChange(e.target.value)}
          />
        </label>
        {children}
        <div className="grid min-w-0 gap-1.5 text-xs font-medium">
          Kênh tiếp cận
          <DashboardSelect
            label="Kênh tiếp cận"
            value={channel}
            options={options}
            onSelect={(channel) => set({ ...filters, channel })}
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-10 gap-1.5"
          onClick={() => set(initialFilters())}
        >
          <RotateCcwIcon className="size-3.5" />
          Xóa lọc
        </Button>
      </div>
      {extraRow}
    </div>
  )
}
