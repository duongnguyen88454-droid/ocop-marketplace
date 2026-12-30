import { MegaphoneIcon } from 'lucide-react'

import { ListRowsSkeleton } from '@/components/skeletons'
import { Card, CardContent } from '@/components/ui/card'

import { useSellerCollections } from '../../../hooks/useSellerCollections'
import { SellerCollectionCard } from './SellerCollectionCard'
import { SellerCollectionsFiltersBar } from './SellerCollectionsFiltersBar'
import { SellerCollectionsStatsBar } from './SellerCollectionsStatsBar'

// Khối điều phối trang Chiến dịch mùa vụ bên Kênh HTX (/seller/collections)
export function SellerCollectionManagement() {
  const { collections, stats, tabFilter, isLoading, setTabFilter } =
    useSellerCollections()

  const collectionCards = collections.map((collection) => (
    <SellerCollectionCard key={collection.id} collection={collection} />
  ))

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-5">
          <SellerCollectionsStatsBar stats={stats} />

          <section className="flex flex-1 flex-col gap-4">
            <SellerCollectionsFiltersBar
              totalCount={stats.total}
              tabFilter={tabFilter}
              onTabChange={setTabFilter}
            />

            {isLoading ? (
              <ListRowsSkeleton rows={3} />
            ) : collections.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <span className="mb-3 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <MegaphoneIcon className="size-7" />
                </span>
                <h3 className="text-base font-bold text-foreground">
                  Chưa có chiến dịch phù hợp
                </h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Khi sàn OCOP mở chiến dịch mùa vụ mới, danh sách sẽ hiển thị
                  tại đây để HTX đăng ký sản phẩm tham gia.
                </p>
              </div>
            ) : (
              <div className="space-y-3">{collectionCards}</div>
            )}
          </section>
        </CardContent>
      </Card>
    </div>
  )
}

