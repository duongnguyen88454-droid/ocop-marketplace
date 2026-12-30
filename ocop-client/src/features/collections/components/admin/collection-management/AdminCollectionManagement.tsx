import { Card, CardContent } from '@/components/ui/card'

import { useAdminCollections } from '../../../hooks/useAdminCollections'
import { AdminCollectionsFiltersBar } from './AdminCollectionsFiltersBar'
import { AdminCollectionsStatsBar } from './AdminCollectionsStatsBar'
import { AdminCollectionsTable } from './AdminCollectionsTable'

// Khối điều phối trang Quản lý chiến dịch mùa vụ bên Admin (/admin/collections)
export function AdminCollectionManagement() {
  const {
    collections,
    stats,
    tabFilter,
    page,
    totalPages,
    isLoading,
    togglingId,
    setTabFilter,
    setPage,
    toggleActive,
  } = useAdminCollections()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-4">
          <AdminCollectionsStatsBar stats={stats} />

          <section className="flex flex-1 flex-col">
            <AdminCollectionsFiltersBar
              totalCount={stats.total}
              tabFilter={tabFilter}
              onTabChange={setTabFilter}
            />

            <AdminCollectionsTable
              collections={collections}
              isLoading={isLoading}
              isFiltered={tabFilter !== 'ALL'}
              page={page}
              totalPages={totalPages}
              togglingId={togglingId}
              onResetFilters={() => setTabFilter('ALL')}
              onPageChange={setPage}
              onToggleActive={toggleActive}
            />
          </section>
        </CardContent>
      </Card>
    </div>
  )
}

