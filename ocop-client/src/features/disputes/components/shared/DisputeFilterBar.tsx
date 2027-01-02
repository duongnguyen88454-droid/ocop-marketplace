import { RefreshCwIcon, RotateCcwIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { defaultFilter } from '../../hooks/useDisputesList'
import type { DisputesFilter } from '../../types/dispute.types'
import {
  DISPUTE_DECISION_META,
  DISPUTE_STATUS_META,
} from '../../utils/disputeMeta.util'

interface DisputeFilterBarProps {
  filter: DisputesFilter
  onChange: (value: DisputesFilter) => void
  onRefresh: () => void
}

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  ...Object.entries(DISPUTE_STATUS_META).map(([value, meta]) => ({
    value,
    label: meta.label,
  })),
]

const DECISION_OPTIONS = [
  { value: 'ALL', label: 'Tất cả kết quả' },
  ...Object.entries(DISPUTE_DECISION_META).map(([value, meta]) => ({
    value,
    label: meta.shortLabel,
  })),
]

// Thanh lọc trạng thái & kết quả phân xử (đồng bộ shadcn Select)
export function DisputeFilterBar({
  filter,
  onChange,
  onRefresh,
}: DisputeFilterBarProps) {
  const statusItems = STATUS_OPTIONS.map((opt) => (
    <SelectItem key={opt.value} value={opt.value}>
      {opt.label}
    </SelectItem>
  ))

  const decisionItems = DECISION_OPTIONS.map((opt) => (
    <SelectItem key={opt.value} value={opt.value}>
      {opt.label}
    </SelectItem>
  ))

  const currentStatusLabel =
    STATUS_OPTIONS.find((opt) => opt.value === filter.status)?.label ??
    'Trạng thái'
  const currentDecisionLabel =
    DECISION_OPTIONS.find((opt) => opt.value === filter.decision)?.label ??
    'Kết quả'
  const hasFilter = filter.status !== 'ALL' || filter.decision !== 'ALL'

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={filter.status}
        items={STATUS_OPTIONS}
        onValueChange={(nextValue) => {
          if (typeof nextValue !== 'string') return
          const status = nextValue as DisputesFilter['status']
          onChange({
            status,
            decision:
              status === 'OPEN' || status === 'UNDER_REVIEW'
                ? 'ALL'
                : filter.decision,
          })
        }}
      >
        <SelectTrigger
          aria-label="Lọc theo trạng thái khiếu nại"
          className="w-full bg-background data-[size=default]:h-9 sm:w-44"
        >
          <SelectValue placeholder="Trạng thái">
            {currentStatusLabel}
          </SelectValue>
        </SelectTrigger>
        <SelectContent align="start" alignItemWithTrigger={false}>
          <SelectGroup>{statusItems}</SelectGroup>
        </SelectContent>
      </Select>

      <Select
        value={filter.decision}
        items={DECISION_OPTIONS}
        onValueChange={(nextValue) => {
          if (typeof nextValue !== 'string') return
          const decision = nextValue as DisputesFilter['decision']
          onChange({
            decision,
            status: decision === 'ALL' ? filter.status : 'RESOLVED',
          })
        }}
      >
        <SelectTrigger
          aria-label="Lọc theo kết quả phân xử"
          className="w-full bg-background data-[size=default]:h-9 sm:w-44"
        >
          <SelectValue placeholder="Kết quả">{currentDecisionLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent align="start" alignItemWithTrigger={false}>
          <SelectGroup>{decisionItems}</SelectGroup>
        </SelectContent>
      </Select>

      {hasFilter && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(defaultFilter)}
          className="h-9 gap-1.5"
        >
          <RotateCcwIcon className="size-3.5" />
          <span>Xóa lọc</span>
        </Button>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="ml-auto h-9 gap-1.5"
        onClick={onRefresh}
      >
        <RefreshCwIcon className="size-3.5" />
        <span>Làm mới</span>
      </Button>
    </div>
  )
}
