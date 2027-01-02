import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Card, CardContent } from '@/components/ui/card'

import { useAdminStories } from '../../../hooks/admin/useAdminStories'
import { AdminStoriesStatsBar } from './AdminStoriesStatsBar'
import { AdminStoriesTable } from './AdminStoriesTable'
import { AdminStoriesFilterBar } from './AdminStoriesFilterBar'

// Khối điều phối trang Kiểm duyệt Câu chuyện HTX của Admin (/admin/stories)
export function AdminStoriesView() {
  const { stories, activeCount, stats, tabFilter, isLoading, setTabFilter } =
    useAdminStories()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-4">
          <header className="flex flex-col gap-2">
            <Link
              to="/admin/marketing"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>Quay lại Quảng bá sản phẩm</span>
            </Link>
          </header>

          <AdminStoriesStatsBar stats={stats} />

          <section className="flex flex-1 flex-col">
            <AdminStoriesFilterBar
              totalCount={activeCount}
              tabFilter={tabFilter}
              onTabChange={setTabFilter}
            />

            <AdminStoriesTable
              stories={stories}
              isLoading={isLoading}
              isFiltered={tabFilter !== 'ACTIVE'}
              onResetFilters={() => setTabFilter('ACTIVE')}
            />
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
