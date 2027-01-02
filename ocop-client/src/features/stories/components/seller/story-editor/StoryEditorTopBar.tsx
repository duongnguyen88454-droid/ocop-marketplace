import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  SaveIcon,
  SendIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'

import { type StoryStatus } from '../../../types/story.types'

interface StoryEditorTopBarProps {
  status: StoryStatus
  hasPendingEdit?: boolean
  imageCount: number
  showPreview: boolean
  isSaving: boolean
  onTogglePreview: () => void
  onSaveDraft: () => void
  onSubmitReview: () => void
}

export function StoryEditorTopBar({
  status,
  hasPendingEdit = false,
  showPreview,
  isSaving,
  onTogglePreview,
  onSaveDraft,
  onSubmitReview,
}: StoryEditorTopBarProps) {
  const isPendingPublishedEdit = status === 'PUBLISHED' && hasPendingEdit
  const isPendingReview = status === 'PENDING' || isPendingPublishedEdit
  const isActionDisabled = isSaving || isPendingReview
  const pendingHint =
    status === 'PENDING'
      ? 'Câu chuyện đang chờ Admin duyệt'
      : isPendingPublishedEdit
        ? 'Bản chỉnh sửa đang chờ Admin duyệt'
        : undefined

  return (
    <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-card px-5 py-3">
      <div className="flex items-center gap-3">
        <Link
          to="/seller/stories"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại</span>
        </Link>

        <span className="h-4 w-px bg-border" />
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
          disabled={isActionDisabled}
          title={pendingHint}
          onClick={onSaveDraft}
        >
          {isSaving ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <SaveIcon className="size-4" />
          )}
          <span>Lưu nháp</span>
        </Button>

        <Button
          type="button"
          size="sm"
          disabled={isActionDisabled}
          title={pendingHint}
          onClick={onSubmitReview}
        >
          {isSaving ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <SendIcon className="size-4" />
          )}
          <span>Gửi duyệt</span>
        </Button>
      </div>
    </header>
  )
}

