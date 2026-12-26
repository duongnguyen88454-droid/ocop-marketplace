import { PlusIcon } from 'lucide-react'

import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'

import type {
  BatchStockStatus,
  ProductBatchesFilter,
} from '../../../types/batch.types'

interface ProductBatchesFiltersBarProps {
  filter: ProductBatchesFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onStatusChange: (status: BatchStockStatus | 'ALL') => void
  onSearch: () => void
  onReset: () => void
  onOpenCreate: () => void
}

const BATCH_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái lô' },
  { value: 'IN_STOCK', label: 'Còn hàng' },
  { value: 'EXPIRING_SOON', label: 'Sắp hết hạn' },
  { value: 'OUT_OF_STOCK', label: 'Hết hàng' },
  { value: 'EXPIRED', label: 'Đã hết hạn' },
]

// Thanh tìm kiếm, lọc trạng thái và nút nhập lô mới trên trang chi tiết lô hàng
export function ProductBatchesFiltersBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onSearch,
  onReset,
  onOpenCreate,
}: ProductBatchesFiltersBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'stockStatus',
      ariaLabel: 'Lọc theo trạng thái lô hàng',
      placeholder: 'Trạng thái lô',
      value: filter.stockStatus,
      options: BATCH_STATUS_OPTIONS,
      onChange: (value) => onStatusChange(value as BatchStockStatus | 'ALL'),
      triggerClassName: 'sm:min-w-44',
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Tìm theo mã lô (vd: LOT-...)"
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
      actions={
        <Button
          type="button"
          size="sm"
          onClick={onOpenCreate}
          className="h-10 flex-1 gap-1.5 sm:flex-none"
        >
          <PlusIcon className="size-4" />
          <span>Nhập lô mới</span>
        </Button>
      }
    />
  )
}

