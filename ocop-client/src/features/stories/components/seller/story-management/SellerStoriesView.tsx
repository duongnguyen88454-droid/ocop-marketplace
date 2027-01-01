import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Card, CardContent } from '@/components/ui/card'

import { useSellerStories } from '../../../hooks/seller/useSellerStories'
import { SellerStoriesFilterBar } from './SellerStoriesFilterBar'
import { SellerStoriesStatsBar } from './SellerStoriesStatsBar'
import { SellerStoriesTable } from './SellerStoriesTable'

// Khối điều phối trang Quản lý câu chuyện HTX (/seller/stories)
export function SellerStoriesView() {
  const {
    stories,
    activeCount,
    stats,
    statusFilter,
    pendingReviewCount,
    maxPendingReviews,
    isLoading,
    setStatusFilter,
    togglePin,
  } = useSellerStories()

  const isFiltered = statusFilter !== 'ACTIVE'

  const handleResetFilters = () => {
    setStatusFilter('ACTIVE')
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-4">
          <header className="flex flex-col gap-2">
            <Link
              to="/seller/marketing"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>Quay lại Quảng bá sản phẩm</span>
            </Link>
          </header>

          <SellerStoriesStatsBar
            stats={stats}
            pendingReviewCount={pendingReviewCount}
            maxPendingReviews={maxPendingReviews}
          />

          <section className="flex flex-1 flex-col">
            <SellerStoriesFilterBar
              totalCount={activeCount}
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
