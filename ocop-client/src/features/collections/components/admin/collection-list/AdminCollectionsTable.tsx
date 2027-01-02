import { useMemo } from 'react'
import { MegaphoneIcon, PlusIcon } from 'lucide-react'

import { ResponsiveDataTable } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'
import { Button } from '@/components/ui/button'

import type { AdminCollectionItem } from '../../../types/collection.types'
import { buildAdminCollectionColumns } from '../../../utils/buildAdminCollectionColumns'

interface AdminCollectionsTableProps {
  collections: AdminCollectionItem[]
  isLoading: boolean
  isFiltered: boolean
  onResetFilters: () => void
  onCreateClick: () => void
  onEdit: (collection: AdminCollectionItem) => void
  onManageSubmissions: (collection: AdminCollectionItem) => void
  onCreateEmailCampaign: (collection: AdminCollectionItem) => void
  onPublishDraft: (collection: AdminCollectionItem) => void
  onToggleActive: (collection: AdminCollectionItem) => void
  onDeleteDraft: (collection: AdminCollectionItem) => void
}

// Bảng danh sách Bộ sưu tập dịp lễ bên Admin kèm Skeleton và Empty state
export function AdminCollectionsTable({
  collections,
  isLoading,
  isFiltered,
  onResetFilters,
  onCreateClick,
  onEdit,
  onManageSubmissions,
  onCreateEmailCampaign,
  onPublishDraft,
  onToggleActive,
  onDeleteDraft,
}: AdminCollectionsTableProps) {
  const columns = useMemo(
    () =>
      buildAdminCollectionColumns({
        onEdit,
        onManageSubmissions,
        onCreateEmailCampaign,
        onPublishDraft,
        onToggleActive,
        onDeleteDraft,
      }),
    [
      onCreateEmailCampaign,
      onDeleteDraft,
      onEdit,
      onManageSubmissions,
      onPublishDraft,
      onToggleActive,
    ],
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
            ? 'Không tìm thấy bộ sưu tập phù hợp'
            : 'Chưa có bộ sưu tập dịp lễ nào'}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isFiltered
            ? 'Thử đổi tab trạng thái hoặc xóa từ khóa tìm kiếm để xem các bộ sưu tập khác.'
            : 'Tạo bộ sưu tập Tết, Trung Thu hoặc mùa vụ để mở cổng cho Hợp tác xã đăng ký đặc sản OCOP.'}
        </p>

        {isFiltered ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4 rounded-xl px-5"
            onClick={onResetFilters}
          >
            Xem tất cả bộ sưu tập
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            className="mt-4 rounded-xl px-5"
            onClick={onCreateClick}
          >
            <PlusIcon className="size-4" />
            <span>Tạo bộ sưu tập đầu tiên</span>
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

