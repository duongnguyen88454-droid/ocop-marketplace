import { PlusIcon } from 'lucide-react'

import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'

import type {
  ProductCertificateStatus,
  SellerProductsFilter,
} from '../../../types/product.types'

interface ProductFiltersBarProps {
  filter: SellerProductsFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onIsActiveChange: (isActive: 'ALL' | 'true' | 'false') => void
  onCertStatusChange: (status: ProductCertificateStatus | 'ALL') => void
  onSearch: () => void
  onReset: () => void
  onOpenCreate: () => void
}

const ACTIVE_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái bán' },
  { value: 'true', label: 'Đang mở bán' },
  { value: 'false', label: 'Đang tạm ẩn' },
]

const CERT_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả OCOP' },
  { value: 'APPROVED', label: 'OCOP hợp lệ' },
  { value: 'PENDING', label: 'Chờ duyệt OCOP' },
  { value: 'REJECTED', label: 'OCOP bị từ chối' },
  { value: 'EXPIRED', label: 'OCOP hết hạn' },
]

// Thanh tìm kiếm, lọc và nút thêm sản phẩm mới của kênh HTX
export function ProductFiltersBar({
  filter,
  isLoading,
  onKeywordChange,
  onIsActiveChange,
  onCertStatusChange,
  onSearch,
  onReset,
  onOpenCreate,
}: ProductFiltersBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'isActive',
      ariaLabel: 'Lọc theo trạng thái bán',
      placeholder: 'Trạng thái bán',
      value: filter.isActive,
      options: ACTIVE_STATUS_OPTIONS,
      onChange: (value) => onIsActiveChange(value as 'ALL' | 'true' | 'false'),
      triggerClassName: 'sm:min-w-48',
    },
    {
      id: 'certificateStatus',
      ariaLabel: 'Lọc theo chứng nhận OCOP',
      placeholder: 'Chứng nhận OCOP',
      value: filter.certificateStatus,
      options: CERT_STATUS_OPTIONS,
      onChange: (value) =>
        onCertStatusChange(value as ProductCertificateStatus | 'ALL'),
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
          variant="outline"
          onClick={onOpenCreate}
          className="h-10 flex-1 gap-1.5 sm:flex-none"
        >
          <PlusIcon className="size-4" />
          <span>Thêm sản phẩm</span>
        </Button>
      }
    />
  )
}
