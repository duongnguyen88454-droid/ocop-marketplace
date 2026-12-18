import type { ChangeEvent, FormEvent } from 'react'
import { RotateCcwIcon, SearchIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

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

const SELECT_CLASS =
  'h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20'

// Thanh tìm kiếm và lọc hồ sơ hợp tác xã (bấm Tìm kiếm hoặc Enter để gọi API)
export function CooperativeFiltersBar({
  filter,
  isLoading,
  onKeywordChange,
  onStatusChange,
  onSearch,
  onReset,
}: CooperativeFiltersBarProps) {
  // Xử lý sự kiện nhập từ khóa tìm kiếm hợp tác xã
  const handleKeywordInput = (event: ChangeEvent<HTMLInputElement>) => {
    onKeywordChange(event.target.value)
  }

  // Xử lý sự kiện chọn trạng thái hồ sơ cần lọc
  const handleStatusSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(event.target.value as ApprovalStatus | 'ALL')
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
          placeholder="Tìm theo tên HTX, người đại diện, email..."
          className="h-10 bg-background pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <select
          aria-label="Lọc theo trạng thái hồ sơ"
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

        <Button type="submit" variant="outline" size="sm" disabled={isLoading} className="h-10 gap-1.5">
          <SearchIcon className="size-3.5" />
          <span>Tìm kiếm</span>
        </Button>

      </div>
    </form>
  )
}
