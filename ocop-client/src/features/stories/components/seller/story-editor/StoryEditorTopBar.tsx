import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  ImageIcon,
  Loader2Icon,
  SaveIcon,
  SendIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'

import { MAX_STORY_IMAGES, type StoryStatus } from '../../../types/story.types'

const STATUS_LABELS: Record<StoryStatus, string> = {
  DRAFT: 'Bản nháp',
  PENDING: 'Chờ Admin duyệt',
  PUBLISHED: 'Đang hiển thị',
  REJECTED: 'Cần chỉnh sửa',
  ARCHIVED: 'Đã lưu trữ',
}

interface StoryEditorTopBarProps {
  status: StoryStatus
  imageCount: number
  showPreview: boolean
  isSaving: boolean
  onTogglePreview: () => void
  onSaveDraft: () => void
  onSubmitReview: () => void
}

export function StoryEditorTopBar({
  status,
  imageCount,
  showPreview,
  isSaving,
  onTogglePreview,
  onSaveDraft,
  onSubmitReview,
}: StoryEditorTopBarProps) {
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

        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
          {STATUS_LABELS[status]}
        </span>

        <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
          <ImageIcon className="size-3.5" />
          <span className="tabular-nums">
            {imageCount}/{MAX_STORY_IMAGES} ảnh
          </span>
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
          <span>Lưu nháp</span>
        </Button>

        <Button
          type="button"
          size="sm"
          disabled={isSaving}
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

