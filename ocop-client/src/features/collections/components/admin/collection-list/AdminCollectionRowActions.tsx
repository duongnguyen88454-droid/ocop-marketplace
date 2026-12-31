import {
  ClipboardListIcon,
  PencilIcon,
  PlayIcon,
  PowerIcon,
  Trash2Icon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { AdminCollectionItem } from '../../../types/collection.types'

interface AdminCollectionRowActionsProps {
  collection: AdminCollectionItem
  onEdit: (collection: AdminCollectionItem) => void
  onManageSubmissions: (collection: AdminCollectionItem) => void
  onPublishDraft: (collection: AdminCollectionItem) => void
  onToggleActive: (collection: AdminCollectionItem) => void
  onDeleteDraft: (collection: AdminCollectionItem) => void
}

// Cụm nút thao tác 1 hàng gọn theo đúng trạng thái vòng đời
export function AdminCollectionRowActions({
  collection,
  onEdit,
  onManageSubmissions,
  onPublishDraft,
  onToggleActive,
  onDeleteDraft,
}: AdminCollectionRowActionsProps) {
  const status = collection.computedStatus

  if (status === 'DRAFT') {
    return (
      <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
        <Button
          type="button"
          size="xs"
          className="rounded-lg"
          onClick={() => onPublishDraft(collection)}
        >
          <PlayIcon className="size-3.5" />
          <span>Mở</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg"
          onClick={() => onEdit(collection)}
        >
          <PencilIcon className="size-3.5" />
          <span>Sửa</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDeleteDraft(collection)}
        >
          <Trash2Icon className="size-3.5" />
          <span>Xóa</span>
        </Button>
      </div>
    )
  }

  if (status === 'ENDED') {
    return (
      <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg"
          onClick={() => onManageSubmissions(collection)}
        >
          <ClipboardListIcon className="size-3.5" />
          <span>Xem</span>
        </Button>
      </div>
    )
  }

  if (status === 'DISABLED') {
    return (
      <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg border-primary/35 text-primary hover:bg-primary/10 hover:text-primary"
          onClick={() => onToggleActive(collection)}
        >
          <PowerIcon className="size-3.5" />
          <span>Bật</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg"
          onClick={() => onEdit(collection)}
        >
          <PencilIcon className="size-3.5" />
          <span>Sửa</span>
        </Button>
      </div>
    )
  }

  return (
    <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="xs"
        className="rounded-lg"
        onClick={() => onManageSubmissions(collection)}
      >
        <ClipboardListIcon className="size-3.5" />
        <span>Duyệt SP</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="xs"
        className="rounded-lg"
        onClick={() => onEdit(collection)}
      >
        <PencilIcon className="size-3.5" />
        <span>Sửa</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="xs"
        className="rounded-lg text-muted-foreground hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
        onClick={() => onToggleActive(collection)}
      >
        <PowerIcon className="size-3.5" />
        <span>Tắt</span>
      </Button>
    </div>
  )
}

