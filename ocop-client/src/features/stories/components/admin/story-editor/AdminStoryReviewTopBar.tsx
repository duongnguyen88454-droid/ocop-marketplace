import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  XCircleIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'

import type { StoryStatus } from '../../../types/story.types'

interface AdminStoryReviewTopBarProps {
  status: StoryStatus
  cooperativeName: string
  hasPendingEdit: boolean
  imageCount: number
  showPreview: boolean
  isSubmitting: boolean
  onTogglePreview: () => void
  onApprove: () => void
  onReject: () => void
  onArchive: () => void
  onUnarchive: () => void
}

// Thanh công cụ cố định trên cùng của trang Biên tập & Kiểm duyệt bài viết dành cho Admin
export function AdminStoryReviewTopBar({
  status,
  hasPendingEdit,
  showPreview,
  isSubmitting,
  onTogglePreview,
  onApprove,
  onReject,
  onArchive,
  onUnarchive,
}: AdminStoryReviewTopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-card px-5 py-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          to="/admin/stories"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại</span>
        </Link>

        <span className="h-4 w-px bg-border" />

        {hasPendingEdit && (
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            Bản sửa chờ duyệt
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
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

        {status === 'ARCHIVED' ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={onUnarchive}
          >
            <EyeIcon className="size-4" />
            <span>Bỏ ẩn bài viết</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={onArchive}
          >
            <EyeOffIcon className="size-4" />
            <span>Ẩn bài viết</span>
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSubmitting}
          onClick={onReject}
          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <XCircleIcon className="size-4" />
          <span>Yêu cầu sửa</span>
        </Button>

        <Button
          type="button"
          size="sm"
          disabled={isSubmitting}
          onClick={onApprove}
        >
          {isSubmitting ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <CheckCircle2Icon className="size-4" />
          )}
          <span>Phê duyệt &amp; Xuất bản</span>
        </Button>
      </div>
    </header>
  )
}

