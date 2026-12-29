import toast from 'react-hot-toast'

import { Card, CardContent } from '@/components/ui/card'
import { getApiErrorMessage } from '@/utils/apiError'

import { updateStory } from '../../../api/storiesApi'
import { useSellerStories } from '../../../hooks/useSellerStories'
import type { ManageStoryItem } from '../../../types/story.types'
import { SellerStoriesFiltersBar } from './SellerStoriesFiltersBar'
import { SellerStoriesHeader } from './SellerStoriesHeader'
import { SellerStoriesTable } from './SellerStoriesTable'

// Khối điều phối trang Quản lý câu chuyện HTX (/seller/stories)
export function SellerStoryManagement() {
  const {
    stories,
    stats,
    statusFilter,
    pendingReviewCount,
    maxPendingReviews,
    isLoading,
    setStatusFilter,
    reload,
  } = useSellerStories()

  const handleTogglePin = async (story: ManageStoryItem) => {
    try {
      await updateStory(story.id, { isPinned: !story.isPinned })
      toast.success(
        story.isPinned
          ? 'Đã bỏ ghim bài viết'
          : 'Đã ghim làm bài giới thiệu chính của HTX',
      )
      reload()
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể cập nhật trạng thái ghim bài'),
      )
    }
  }

  const isFiltered = statusFilter !== 'ALL'

  const handleResetFilters = () => {
    setStatusFilter('ALL')
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-4">
          <SellerStoriesHeader
            stats={stats}
            pendingReviewCount={pendingReviewCount}
            maxPendingReviews={maxPendingReviews}
          />

          <section className="flex flex-1 flex-col">
            <SellerStoriesFiltersBar
              totalCount={stats.total}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
            />

            <SellerStoriesTable
              stories={stories}
              isLoading={isLoading}
              isFiltered={isFiltered}
              onResetFilters={handleResetFilters}
              onTogglePin={(story) => void handleTogglePin(story)}
            />
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
