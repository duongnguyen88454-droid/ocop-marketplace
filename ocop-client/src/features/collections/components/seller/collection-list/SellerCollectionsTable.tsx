import { useMemo } from 'react'
import { MegaphoneIcon } from 'lucide-react'

import { ResponsiveDataTable } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'
import { Button } from '@/components/ui/button'

import type { HtxCollectionItem } from '../../../types/collection.types'
import { buildSellerCollectionColumns } from '../../../utils/buildSellerCollectionColumns'

interface SellerCollectionsTableProps {
  collections: HtxCollectionItem[]
  isLoading: boolean
  isFiltered: boolean
  onResetFilters: () => void
  onOpenDetail: (collection: HtxCollectionItem) => void
}

// Bảng danh sách chiến dịch mùa vụ bên Seller kèm Skeleton và Empty state
export function SellerCollectionsTable({
  collections,
  isLoading,
  isFiltered,
  onResetFilters,
  onOpenDetail,
}: SellerCollectionsTableProps) {
  const columns = useMemo(
    () => buildSellerCollectionColumns({ onOpenDetail }),
    [onOpenDetail],
  )

  if (isLoading) {
    return (
      <div className="p-5">
        <ListRowsSkeleton rows={5} />
      </div>
    )
  }

  if (collections.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex h-24 w-36 items-center justify-center rounded-xl bg-muted/45">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
            <MegaphoneIcon className="size-7" />
          </span>
        </div>

        <h3 className="text-base font-bold text-foreground">
          {isFiltered
            ? 'Không có chiến dịch phù hợp'
            : 'Chưa có chiến dịch mùa vụ nào'}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isFiltered
            ? 'Thử đổi tab trạng thái hoặc xóa từ khóa tìm kiếm.'
            : 'Khi sàn mở chiến dịch dịp lễ, danh sách đăng ký sẽ hiển thị tại đây.'}
        </p>

        {isFiltered && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4 rounded-xl px-5"
            onClick={onResetFilters}
          >
            Xem tất cả chiến dịch
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 pt-2">
      <ResponsiveDataTable
        columns={columns}
        data={collections}
        getRowId={(item) => item.id}
      />
    </div>
  )
}

