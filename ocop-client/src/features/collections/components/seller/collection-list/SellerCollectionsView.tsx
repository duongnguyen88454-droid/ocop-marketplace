import { ArrowLeftIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { TablePagination } from '@/components/data-table'
import { Card, CardContent } from '@/components/ui/card'

import { useSellerCollectionsList } from '../../../hooks/seller/useSellerCollectionsList'
import type { HtxCollectionItem } from '../../../types/collection.types'
import { SellerCollectionsFilterBar } from './SellerCollectionsFilterBar'
import { SellerCollectionsStatsBar } from './SellerCollectionsStatsBar'
import { SellerCollectionsTable } from './SellerCollectionsTable'

// Khối điều phối trang Danh sách Chiến dịch mùa vụ bên Seller (/seller/collections)
export function SellerCollectionsView() {
  const navigate = useNavigate()
  const {
    collections,
    totalCount,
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
  } = useSellerCollectionsList()

  const handleOpenDetail = (collection: HtxCollectionItem) => {
    void navigate(`/seller/collections/${collection.id}`)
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

          <SellerCollectionsStatsBar stats={stats} />

          <section className="flex flex-1 flex-col">
            <SellerCollectionsFilterBar
              totalCount={totalCount}
              tabFilter={tabFilter}
              searchKeyword={searchKeyword}
              onTabChange={setTabFilter}
              onSearchChange={setSearchKeyword}
            />

            <SellerCollectionsTable
              collections={collections}
              isLoading={isLoading}
              isFiltered={isFiltered}
              onResetFilters={resetFilters}
              onOpenDetail={handleOpenDetail}
            />
          </section>
        </CardContent>

        {!isLoading && totalFiltered > 0 && (
          <TablePagination
            page={page}
            limit={limit}
            total={totalFiltered}
            itemLabel="chiến dịch"
            onPageChange={setPage}
          />
        )}
      </Card>
    </div>
  )
}
