import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'

import type {
  SellerOrdersFilter,
  SubOrderStatus,
} from '../../../types/order.types'

interface SellerOrderFilterBarProps {
  filter: SellerOrdersFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onStatusChange: (status: SubOrderStatus | 'ALL') => void
  onSearch: () => void
  onReset: () => void
}

const ORDER_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang vận chuyển' },
  { value: 'DELIVERED', label: 'Đã giao hàng' },
  { value: 'RETURNED', label: 'Đã hoàn tiền' },
  { value: 'CANCELLED', label: 'Đã hủy' },
]

// Thanh tìm kiếm và lọc trạng thái đơn hàng con của HTX
export function SellerOrderFilterBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onSearch,
  onReset,
}: SellerOrderFilterBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'status',
      ariaLabel: 'Lọc theo trạng thái đơn hàng',
      placeholder: 'Trạng thái đơn',
      value: filter.status,
      options: ORDER_STATUS_OPTIONS,
      onChange: (value) =>
        onStatusChange(value as SubOrderStatus | 'ALL'),
      triggerClassName: 'sm:min-w-44',
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Tìm theo mã đơn hàng..."
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
    />
  )
}

