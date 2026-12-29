import { Card, CardContent } from '@/components/ui/card'

import { useSellerStories } from '../../../hooks/useSellerStories'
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
    togglePin,
  } = useSellerStories()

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
              onTogglePin={(story) => void togglePin(story)}
            />
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
