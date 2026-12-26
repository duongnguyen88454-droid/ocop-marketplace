import { AlertTriangleIcon } from 'lucide-react'

import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'

import type {
  ProductInventoryStatus,
  SellerInventoryFilter,
} from '../../../types/batch.types'

interface BatchFiltersBarProps {
  filter: SellerInventoryFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onStatusChange: (status: ProductInventoryStatus | 'ALL') => void
  onToggleExpiringSoon: () => void
  onSearch: () => void
  onReset: () => void
}

const INVENTORY_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả tồn kho' },
  { value: 'IN_STOCK', label: 'Còn hàng' },
  { value: 'LOW_STOCK', label: 'Sắp hết hàng' },
  { value: 'OUT_OF_STOCK', label: 'Hết hàng' },
]

// Thanh tìm kiếm và lọc tổng quan tồn kho lô hàng của HTX
export function BatchFiltersBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onToggleExpiringSoon,
  onSearch,
  onReset,
}: BatchFiltersBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'inventoryStatus',
      ariaLabel: 'Lọc theo trạng thái tồn kho',
      placeholder: 'Trạng thái tồn kho',
      value: filter.inventoryStatus,
      options: INVENTORY_STATUS_OPTIONS,
      onChange: (value) =>
        onStatusChange(value as ProductInventoryStatus | 'ALL'),
      triggerClassName: 'sm:min-w-44',
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Tìm theo tên sản phẩm..."
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
      actions={
        <Button
          type="button"
          size="sm"
          variant={filter.hasExpiringSoon ? 'default' : 'outline'}
          onClick={onToggleExpiringSoon}
          className="h-10 flex-1 gap-1.5 sm:flex-none"
        >
          <AlertTriangleIcon className="size-4" />
          <span>Sắp hết hạn</span>
        </Button>
      }
    />
  )
}

