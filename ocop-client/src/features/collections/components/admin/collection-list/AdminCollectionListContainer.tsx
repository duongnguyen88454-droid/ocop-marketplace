import { ArrowLeftIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link } from 'react-router'

import { TablePagination } from '@/components/data-table'
import { Card, CardContent } from '@/components/ui/card'

import { useAdminCollectionsList } from '../../../hooks/useAdminCollectionsList'
import type { AdminCollectionItem } from '../../../types/collection.types'
import { AdminCollectionsFilterBar } from './AdminCollectionsFilterBar'
import { AdminCollectionsStatsBar } from './AdminCollectionsStatsBar'
import { AdminCollectionsTable } from './AdminCollectionsTable'

// Khối điều phối trang Danh sách Bộ sưu tập dịp lễ (/admin/marketing/collections)
export function AdminCollectionListContainer() {
  const {
    collections,
    page,
    limit,
    totalFiltered,
    stats,
    tabFilter,
    searchKeyword,
    isLoading,
    isFiltered,
    setPage,
    setTabFilter,
    setSearchKeyword,
    resetFilters,
    publishDraft,
    toggleActive,
    deleteDraft,
  } = useAdminCollectionsList()

  const handleCreateClick = () => {
    toast('Màn hình Tạo bộ sưu tập mới sẽ được dựng ngay ở bước kế tiếp.')
  }

  const handleEdit = (collection: AdminCollectionItem) => {
    toast(
      `Màn hình Chỉnh sửa "${collection.title}" sẽ được dựng ở bước kế tiếp.`,
    )
  }

  const handleManageSubmissions = (collection: AdminCollectionItem) => {
    toast(
      `Màn hình Duyệt & Sắp xếp SP cho "${collection.title}" sẽ được dựng ở bước kế tiếp.`,
    )
  }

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

          <AdminCollectionsStatsBar stats={stats} />

          <section className="flex flex-1 flex-col">
            <AdminCollectionsFilterBar
              totalCount={stats.total}
              tabFilter={tabFilter}
              searchKeyword={searchKeyword}
              onTabChange={setTabFilter}
              onSearchChange={setSearchKeyword}
              onCreateClick={handleCreateClick}
            />

            <AdminCollectionsTable
              collections={collections}
              isLoading={isLoading}
              isFiltered={isFiltered}
              onResetFilters={resetFilters}
              onCreateClick={handleCreateClick}
              onEdit={handleEdit}
              onManageSubmissions={handleManageSubmissions}
              onPublishDraft={publishDraft}
              onToggleActive={toggleActive}
              onDeleteDraft={deleteDraft}
            />
          </section>
        </CardContent>

        {!isLoading && totalFiltered > 0 && (
          <TablePagination
            page={page}
            limit={limit}
            total={totalFiltered}
            itemLabel="bộ sưu tập"
            onPageChange={setPage}
          />
        )}
      </Card>
    </div>
  )
}

