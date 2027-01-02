import { useMemo } from 'react'
import { BookOpenTextIcon } from 'lucide-react'

import { ResponsiveDataTable } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'

import type { ManageStoryItem } from '../../../types/story.types'
import { buildAdminStoryColumns } from '../../../utils/buildAdminStoryColumns'

interface AdminStoriesTableProps {
  stories: ManageStoryItem[]
  isLoading: boolean
  isFiltered: boolean
  onResetFilters: () => void
}

// Bảng danh sách câu chuyện HTX chờ duyệt / đã xuất bản bên Admin
export function AdminStoriesTable({
  stories,
  isLoading,
  isFiltered,
  onResetFilters,
}: AdminStoriesTableProps) {
  const columns = useMemo(() => buildAdminStoryColumns(), [])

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
            ? 'Không có câu chuyện ở trạng thái này'
            : 'Chưa có câu chuyện nào từ HTX'}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isFiltered
            ? 'Thử chuyển sang tab khác để xem các bài viết còn lại.'
            : 'Các câu chuyện HTX gửi lên sẽ hiển thị tại đây để quản trị viên kiểm duyệt và tối ưu SEO.'}
        </p>

        {isFiltered && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-muted px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted/80"
          >
            Xem tất cả câu chuyện
          </button>
        )}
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

