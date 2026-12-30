import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  PlayIcon,
  SaveIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'

import type { CollectionComputedStatus } from '../../../types/collection.types'
import { COLLECTION_STATUS_META } from '../../../utils/collectionMeta'

interface AdminCollectionFormTopBarProps {
  isEditMode: boolean
  computedStatus: CollectionComputedStatus
  showPreview: boolean
  isSaving: boolean
  onTogglePreview: () => void
  onSaveDraft: () => void
  onStartCampaign: () => void
}

// Thanh công cụ trên cùng: Quay lại + Ẩn/Hiện xem trước + Lưu bộ sưu tập + Bắt đầu chiến dịch
export function AdminCollectionFormTopBar({
  isEditMode,
  computedStatus,
  showPreview,
  isSaving,
  onTogglePreview,
  onSaveDraft,
  onStartCampaign,
}: AdminCollectionFormTopBarProps) {
  const statusLabel = isEditMode
    ? COLLECTION_STATUS_META[computedStatus].label
    : 'Tạo bộ sưu tập dịp lễ'

  return (
    <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-card px-5 py-3">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/collections"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại</span>
        </Link>

        <span className="h-4 w-px bg-border" />

        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
          {statusLabel}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onTogglePreview}
          className="hidden lg:inline-flex"
        >
          {showPreview ? (
            <>
              <EyeOffIcon className="size-4" />
              <span>Ẩn xem trước</span>
            </>
          ) : (
            <>
              <EyeIcon className="size-4" />
              <span>Xem trước</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSaving}
          onClick={onSaveDraft}
        >
          {isSaving ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <SaveIcon className="size-4" />
          )}
          <span>Lưu chiến dịch</span>
        </Button>

        <Button
          type="button"
          size="sm"
          disabled={isSaving}
          onClick={onStartCampaign}
        >
          {isSaving ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <PlayIcon className="size-4" />
          )}
          <span>Bắt đầu chiến dịch</span>
        </Button>
      </div>
    </header>
  )
}

