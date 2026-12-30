import { useMemo } from 'react'
import { MegaphoneIcon, PlusIcon } from 'lucide-react'
import { Link } from 'react-router'

import { ResponsiveDataTable } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'
import { PaginationBar } from '@/components/ui/pagination-bar'

import type { AdminCollectionItem } from '../../../types/collection.types'
import { buildAdminCollectionColumns } from '../../../utils/buildAdminCollectionColumns'

interface AdminCollectionsTableProps {
  collections: AdminCollectionItem[]
  isLoading: boolean
  isFiltered: boolean
  page: number
  totalPages: number
  togglingId: string | null
  onResetFilters: () => void
  onPageChange: (page: number) => void
  onToggleActive: (collection: AdminCollectionItem) => void
}

// Bảng danh sách chiến dịch mùa vụ bên Admin kèm Skeleton, Empty state và phân trang
export function AdminCollectionsTable({
  collections,
  isLoading,
  isFiltered,
  page,
  totalPages,
  togglingId,
  onResetFilters,
  onPageChange,
  onToggleActive,
}: AdminCollectionsTableProps) {
  const columns = useMemo(
    () => buildAdminCollectionColumns({ togglingId, onToggleActive }),
    [onToggleActive, togglingId],
  )

  if (isLoading) {
    return (
      <div className="p-5">
        <ListRowsSkeleton rows={4} />
      </div>
    )
  }

  if (collections.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-4 flex h-24 w-36 items-center justify-center rounded-xl bg-muted/45">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
            <MegaphoneIcon className="size-7" />
          </span>
        </div>

        <h3 className="text-base font-bold text-foreground">
          {isFiltered
            ? 'Không có chiến dịch ở trạng thái này'
            : 'Chưa có chiến dịch mùa vụ nào'}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isFiltered
            ? 'Thử chuyển sang tab khác để xem các chiến dịch còn lại.'
            : 'Tạo chiến dịch Tết, Trung Thu hoặc Mùa vụ OCOP để các Hợp tác xã đăng ký sản phẩm nổi bật.'}
        </p>

        {isFiltered ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-muted px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted/80"
          >
            Xem tất cả bộ sưu tập
          </button>
        ) : (
          <Link
            to="/admin/collections/new"
            className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <PlusIcon className="size-4" />
            <span>Tạo bộ sưu tập đầu tiên</span>
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-4 pt-2">
      <ResponsiveDataTable
        columns={columns}
        data={collections}
        getRowId={(item) => item.id}
      />

      {totalPages > 1 && (
        <PaginationBar
          currentPage={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  )
}

