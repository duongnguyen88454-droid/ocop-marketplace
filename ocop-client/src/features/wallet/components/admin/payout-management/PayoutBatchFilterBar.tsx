import { PlusIcon } from 'lucide-react'

import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'

import type {
  AdminPayoutBatchesFilter,
  PayoutBatch,
} from '../../../types/wallet.types'

interface PayoutBatchFilterBarProps {
  filter: AdminPayoutBatchesFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onStatusChange: (status: PayoutBatch['status'] | 'ALL') => void
  onSearch: () => void
  onReset: () => void
  onGenerateClick: () => void
}

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'PENDING_TRANSFER', label: 'Chờ chuyển tiền' },
  { value: 'PAID', label: 'Đã chuyển tiền' },
  { value: 'CANCELLED', label: 'Đã hủy' },
]

// Thanh tìm kiếm, lọc trạng thái và nút Chốt kỳ chi trả tuần
export function PayoutBatchFilterBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onSearch,
  onReset,
  onGenerateClick,
}: PayoutBatchFilterBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'payout-status',
      ariaLabel: 'Lọc theo trạng thái chi trả',
      placeholder: 'Trạng thái',
      value: filter.status,
      options: STATUS_OPTIONS,
      onChange: (value) => onStatusChange(value as PayoutBatch['status'] | 'ALL'),
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Lọc theo coopId (UUID v4)..."
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
      actions={
        <Button
          type="button"
          size="sm"
          onClick={onGenerateClick}
          className="h-10 gap-1.5"
        >
          <PlusIcon className="size-4" />
          <span>Chốt kỳ chi trả</span>
        </Button>
      }
    />
  )
}

