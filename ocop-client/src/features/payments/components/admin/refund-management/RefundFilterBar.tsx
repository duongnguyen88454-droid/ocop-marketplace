import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'

import type {
  AdminRefundsFilter,
  RefundReasonType,
  RefundStatus,
} from '../../../types/refund.types'
import { REFUND_REASON_LABELS } from '../../../utils/refundMeta.util'

interface RefundFilterBarProps {
  filter: AdminRefundsFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onStatusChange: (status: RefundStatus | 'ALL') => void
  onReasonChange: (reasonType: RefundReasonType | 'ALL') => void
  onSearch: () => void
  onReset: () => void
}

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'PENDING', label: 'Chờ hoàn tiền' },
  { value: 'PROCESSING', label: 'Đang xử lý' },
  { value: 'COMPLETED', label: 'Đã hoàn tiền' },
  { value: 'REJECTED', label: 'Từ chối' },
]

const REASON_OPTIONS = [
  { value: 'ALL', label: 'Tất cả lý do' },
  ...Object.entries(REFUND_REASON_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
]

// Thanh lọc hàng đợi hoàn tiền Admin (lọc theo UUID orderId, trạng thái và lý do)
export function RefundFilterBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onReasonChange,
  onSearch,
  onReset,
}: RefundFilterBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'refund-status',
      ariaLabel: 'Lọc theo trạng thái hoàn tiền',
      placeholder: 'Trạng thái',
      value: filter.status,
      options: STATUS_OPTIONS,
      onChange: (value) => onStatusChange(value as RefundStatus | 'ALL'),
    },
    {
      id: 'refund-reason',
      ariaLabel: 'Lọc theo lý do hoàn tiền',
      placeholder: 'Lý do',
      value: filter.reasonType,
      options: REASON_OPTIONS,
      onChange: (value) => onReasonChange(value as RefundReasonType | 'ALL'),
      triggerClassName: 'sm:min-w-52',
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Lọc theo orderId (UUID v4)..."
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
    />
  )
}

