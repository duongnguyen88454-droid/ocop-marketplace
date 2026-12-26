import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'
import type { ApprovalStatus } from '@/utils'

import type {
  AdminCertificatesFilter,
  OcopStarRating,
} from '../../../types/producer.types'

interface CertificateFiltersBarProps {
  filter: AdminCertificatesFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onStatusChange: (status: ApprovalStatus | 'ALL') => void
  onStarRatingChange: (starRating: OcopStarRating | 'ALL') => void
  onSearch: () => void
  onReset: () => void
}

const STAR_RATING_OPTIONS = [
  { value: 'ALL', label: 'Tất cả hạng sao' },
  { value: '5', label: 'OCOP 5 sao' },
  { value: '4', label: 'OCOP 4 sao' },
  { value: '3', label: 'OCOP 3 sao' },
]

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Từ chối' },
]

// Thanh tìm kiếm và lọc chứng nhận OCOP (bấm Tìm kiếm hoặc Enter để gọi API)
export function CertificateFiltersBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onStarRatingChange,
  onSearch,
  onReset,
}: CertificateFiltersBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'starRating',
      ariaLabel: 'Lọc theo hạng sao OCOP',
      placeholder: 'Hạng sao OCOP',
      value: filter.starRating,
      options: STAR_RATING_OPTIONS,
      onChange: (value) => onStarRatingChange(value as OcopStarRating | 'ALL'),
    },
    {
      id: 'status',
      ariaLabel: 'Lọc theo trạng thái chứng nhận',
      placeholder: 'Trạng thái',
      value: filter.status,
      options: STATUS_OPTIONS,
      onChange: (value) => onStatusChange(value as ApprovalStatus | 'ALL'),
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Tìm theo tên sản phẩm, HTX, số quyết định..."
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
    />
  )
}
