import { Card, CardContent } from '@/components/ui/card'

import { useAdminStories } from '../../../hooks/useAdminStories'
import { AdminStoriesStatsBar } from './AdminStoriesStatsBar'
import { AdminStoriesTable } from './AdminStoriesTable'
import { AdminStoriesTabsBar } from './AdminStoriesTabsBar'

// Khối điều phối trang Kiểm duyệt Câu chuyện HTX của Admin (/admin/stories)
export function AdminStoryReviewManagement() {
  const { stories, stats, tabFilter, isLoading, setTabFilter } =
    useAdminStories()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-4">
          <AdminStoriesStatsBar stats={stats} />

          <section className="flex flex-1 flex-col">
            <AdminStoriesTabsBar
              totalCount={stats.total}
              tabFilter={tabFilter}
              onTabChange={setTabFilter}
            />

            <AdminStoriesTable
              stories={stories}
              isLoading={isLoading}
              isFiltered={tabFilter !== 'ALL'}
              onResetFilters={() => setTabFilter('ALL')}
            />
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
