import type { ReactNode } from 'react'
import {
  ClipboardListIcon,
  MailIcon,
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
  onCreateEmailCampaign: (collection: AdminCollectionItem) => void
  onPublishDraft: (collection: AdminCollectionItem) => void
  onToggleActive: (collection: AdminCollectionItem) => void
  onDeleteDraft: (collection: AdminCollectionItem) => void
}

interface ActionBtnProps {
  label: string
  icon: ReactNode
  variant?: 'default' | 'outline'
  className?: string
  onClick: () => void
}

function RowActionBtn({
  label,
  icon,
  variant = 'outline',
  className,
  onClick,
}: ActionBtnProps) {
  return (
    <Button
      type="button"
      variant={variant}
      size="xs"
      className={className ? `rounded-lg ${className}` : 'rounded-lg'}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
    </Button>
  )
}

// Cụm nút thao tác 1 hàng gọn theo đúng trạng thái vòng đời bộ sưu tập
export function AdminCollectionRowActions({
  collection,
  onEdit,
  onManageSubmissions,
  onCreateEmailCampaign,
  onPublishDraft,
  onToggleActive,
  onDeleteDraft,
}: AdminCollectionRowActionsProps) {
  const status = collection.computedStatus

  return (
    <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
      {status === 'DRAFT' && (
        <>
          <RowActionBtn
            variant="default"
            label="Mở"
            icon={<PlayIcon className="size-3.5" />}
            onClick={() => onPublishDraft(collection)}
          />
          <RowActionBtn
            label="Sửa"
            icon={<PencilIcon className="size-3.5" />}
            onClick={() => onEdit(collection)}
          />
          <RowActionBtn
            label="Xóa"
            icon={<Trash2Icon className="size-3.5" />}
            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDeleteDraft(collection)}
          />
        </>
      )}

      {status === 'ENDED' && (
        <RowActionBtn
          label="Xem"
          icon={<ClipboardListIcon className="size-3.5" />}
          onClick={() => onManageSubmissions(collection)}
        />
      )}

      {status === 'DISABLED' && (
        <>
          <RowActionBtn
            label="Bật"
            icon={<PowerIcon className="size-3.5" />}
            className="border-primary/35 text-primary hover:bg-primary/10 hover:text-primary"
            onClick={() => onToggleActive(collection)}
          />
          <RowActionBtn
            label="Sửa"
            icon={<PencilIcon className="size-3.5" />}
            onClick={() => onEdit(collection)}
          />
        </>
      )}

      {status !== 'DRAFT' && status !== 'ENDED' && status !== 'DISABLED' && (
        <>
          <RowActionBtn
            label="Duyệt SP"
            icon={<ClipboardListIcon className="size-3.5" />}
            onClick={() => onManageSubmissions(collection)}
          />
          <RowActionBtn
            label="Email"
            icon={<MailIcon className="size-3.5" />}
            className="border-amber-500/35 text-amber-700 hover:bg-amber-500/10 hover:text-amber-800"
            onClick={() => onCreateEmailCampaign(collection)}
          />
          <RowActionBtn
            label="Sửa"
            icon={<PencilIcon className="size-3.5" />}
            onClick={() => onEdit(collection)}
          />
          <RowActionBtn
            label="Tắt"
            icon={<PowerIcon className="size-3.5" />}
            className="text-muted-foreground hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onToggleActive(collection)}
          />
        </>
      )}
    </div>
  )
}
