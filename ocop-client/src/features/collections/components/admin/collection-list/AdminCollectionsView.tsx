import { ArrowLeftIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { TablePagination } from '@/components/data-table'
import { Card, CardContent } from '@/components/ui/card'

import { useAdminCollectionsList } from '../../../hooks/admin/useAdminCollectionsList'
import type { AdminCollectionItem } from '../../../types/collection.types'
import { AdminCollectionsFilterBar } from './AdminCollectionsFilterBar'
import { AdminCollectionsStatsBar } from './AdminCollectionsStatsBar'
import { AdminCollectionsTable } from './AdminCollectionsTable'

// Khối điều phối trang Danh sách Bộ sưu tập dịp lễ (/admin/marketing/collections)
export function AdminCollectionsView() {
  const navigate = useNavigate()
  const {
    collections,
    activeCount,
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
    void navigate('/admin/marketing/collections/new')
  }

  const handleEdit = (collection: AdminCollectionItem) => {
    void navigate(`/admin/marketing/collections/${collection.id}/edit`)
  }

  const handleManageSubmissions = (collection: AdminCollectionItem) => {
    void navigate(`/admin/marketing/collections/${collection.id}/submissions`)
  }

  const handleCreateEmailCampaign = (collection: AdminCollectionItem) => {
    void navigate(
      `/admin/marketing/email-campaigns/new?collectionId=${collection.id}`,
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

            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Bộ sưu tập dịp lễ &amp; Mùa vụ
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Quản lý vòng đời 7 trạng thái, mở cổng cho HTX đăng ký và điều phối hiển thị trên Hero Banner.
              </p>
            </div>
          </header>

          <AdminCollectionsStatsBar stats={stats} />

          <section className="flex flex-1 flex-col">
            <AdminCollectionsFilterBar
              totalCount={activeCount}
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
              onCreateEmailCampaign={handleCreateEmailCampaign}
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
