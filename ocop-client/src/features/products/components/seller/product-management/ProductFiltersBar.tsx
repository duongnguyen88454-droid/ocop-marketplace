import type { ChangeEvent, FormEvent } from 'react'
import { PlusIcon, RotateCcwIcon, SearchIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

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

const SELECT_CLASS =
  'h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20'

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
  // Xử lý sự kiện nhập từ khóa tên sản phẩm
  const handleKeywordInput = (event: ChangeEvent<HTMLInputElement>) => {
    onKeywordChange(event.target.value)
  }

  // Xử lý sự kiện chọn trạng thái mở bán / tạm ẩn
  const handleActiveSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    onIsActiveChange(event.target.value as 'ALL' | 'true' | 'false')
  }

  // Xử lý sự kiện chọn trạng thái chứng nhận OCOP
  const handleCertSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    onCertStatusChange(event.target.value as ProductCertificateStatus | 'ALL')
  }

  // Gửi form lọc (bấm nút Tìm kiếm hoặc nhấn Enter)
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
    >
      <div className="relative min-w-56 flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={filter.keyword}
          onChange={handleKeywordInput}
          placeholder="Tìm theo tên sản phẩm..."
          className="h-10 bg-background pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <select
          aria-label="Lọc theo trạng thái bán"
          value={filter.isActive}
          onChange={handleActiveSelect}
          className={SELECT_CLASS}
        >
          <option value="ALL">Tất cả trạng thái bán</option>
          <option value="true">Đang mở bán</option>
          <option value="false">Đang tạm ẩn</option>
        </select>

        <select
          aria-label="Lọc theo chứng nhận OCOP"
          value={filter.certificateStatus}
          onChange={handleCertSelect}
          className={SELECT_CLASS}
        >
          <option value="ALL">Tất cả OCOP</option>
          <option value="APPROVED">OCOP hợp lệ</option>
          <option value="PENDING">Chờ duyệt OCOP</option>
          <option value="REJECTED">OCOP bị từ chối</option>
          <option value="EXPIRED">OCOP hết hạn</option>
        </select>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={onReset}
          className="h-10 gap-1.5"
        >
          <RotateCcwIcon className="size-3.5" />
          <span>Xóa lọc</span>
        </Button>

        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={isLoading}
          className="h-10 gap-1.5"
        >
          <SearchIcon className="size-3.5" />
          <span>Tìm kiếm</span>
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={onOpenCreate}
          className="h-10 gap-1.5"
          variant="outline"
        >
          <PlusIcon className="size-4" />
          <span>Thêm sản phẩm</span>
        </Button>
      </div>
    </form>
  )
}

