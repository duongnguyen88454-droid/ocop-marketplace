import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'

import type {
  AdminCooperativesFilter,
  ApprovalStatus,
} from '../../../types/producer.types'

interface CooperativeFiltersBarProps {
  filter: AdminCooperativesFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onStatusChange: (status: ApprovalStatus | 'ALL') => void
  onSearch: () => void
  onReset: () => void
}

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Từ chối' },
]

// Thanh tìm kiếm và lọc hồ sơ hợp tác xã (bấm Tìm kiếm hoặc Enter để gọi API)
export function CooperativeFiltersBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onSearch,
  onReset,
}: CooperativeFiltersBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'status',
      ariaLabel: 'Lọc theo trạng thái hồ sơ',
      placeholder: 'Trạng thái hồ sơ',
      value: filter.status,
      options: STATUS_OPTIONS,
      onChange: (value) => onStatusChange(value as ApprovalStatus | 'ALL'),
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Tìm theo tên HTX, người đại diện, email..."
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
    />
  )
}
