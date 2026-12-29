import { useMemo } from 'react'
import { BookOpenTextIcon } from 'lucide-react'

import { ResponsiveDataTable } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'

import type { ManageStoryItem } from '../../../types/story.types'
import { buildSellerStoryColumns } from '../../../utils/buildSellerStoryColumns'

interface SellerStoriesTableProps {
  stories: ManageStoryItem[]
  isLoading: boolean
  isFiltered: boolean
  onResetFilters: () => void
  onTogglePin: (story: ManageStoryItem) => void
}

// Phần thân của khối Danh sách câu chuyện (Skeleton / Empty state theo ngữ cảnh lọc / Bảng dữ liệu)
export function SellerStoriesTable({
  stories,
  isLoading,
  isFiltered,

  onTogglePin,
}: SellerStoriesTableProps) {
  const columns = useMemo(
    () => buildSellerStoryColumns({ onTogglePin }),
    [onTogglePin],
  )

  if (isLoading) {
    return (
      <div className="p-5">
        <ListRowsSkeleton rows={4} />
      </div>
    )
  }

  if (stories.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-4 flex h-24 w-36 items-center justify-center rounded-xl bg-muted/45">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
            <BookOpenTextIcon className="size-7" />
          </span>
        </div>

        <h3 className="text-base font-bold text-foreground">
          {isFiltered
            ? 'Không tìm thấy câu chuyện phù hợp'
            : 'Chưa có câu chuyện nào'}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isFiltered
            ? 'Không có bài viết nào ở trạng thái lọc hiện tại.'
            : 'Chưa có câu chuyện nào chia sẻ về vùng nguyên liệu, quy trình sản xuất và những giá trị đặc trưng của hợp tác xã.'}
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 pt-2">
      <ResponsiveDataTable
        columns={columns}
        data={stories}
        getRowId={(story) => story.id}
      />
    </div>
  )
}
