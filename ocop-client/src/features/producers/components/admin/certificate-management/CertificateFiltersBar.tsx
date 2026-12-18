import type { ChangeEvent, FormEvent } from 'react'
import { RotateCcwIcon, SearchIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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

const SELECT_CLASS =
  'h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20'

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
  // Xử lý sự kiện nhập từ khóa tìm kiếm chứng nhận
  const handleKeywordInput = (event: ChangeEvent<HTMLInputElement>) => {
    onKeywordChange(event.target.value)
  }

  // Xử lý sự kiện chọn trạng thái duyệt cần lọc
  const handleStatusSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(event.target.value as ApprovalStatus | 'ALL')
  }

  // Xử lý sự kiện chọn hạng sao OCOP cần lọc
  const handleStarSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    onStarRatingChange(event.target.value as OcopStarRating | 'ALL')
  }

  // Xử lý gửi form tìm kiếm (bấm nút Tìm kiếm hoặc nhấn Enter)
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
    >
      <div className="relative min-w-64 flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={filter.keyword}
          onChange={handleKeywordInput}
          placeholder="Tìm theo tên sản phẩm, HTX, số quyết định..."
          className="h-10 bg-background pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <select
          aria-label="Lọc theo hạng sao OCOP"
          value={filter.starRating}
          onChange={handleStarSelect}
          className={SELECT_CLASS}
        >
          <option value="ALL">Tất cả hạng sao</option>
          <option value="5">OCOP 5 sao</option>
          <option value="4">OCOP 4 sao</option>
          <option value="3">OCOP 3 sao</option>
        </select>

        <select
          aria-label="Lọc theo trạng thái chứng nhận"
          value={filter.status}
          onChange={handleStatusSelect}
          className={SELECT_CLASS}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PENDING">Chờ duyệt</option>
          <option value="APPROVED">Đã duyệt</option>
          <option value="REJECTED">Từ chối</option>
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
          size="sm"
          variant="outline"
          disabled={isLoading}
          className="h-10 gap-1.5"
        >
          <SearchIcon className="size-3.5" />
          <span>Tìm kiếm</span>
        </Button>

      </div>
    </form>
  )
}
