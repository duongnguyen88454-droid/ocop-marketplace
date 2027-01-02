import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

import { REVIEW_QUICK_TAGS } from '../../hooks/buyer/useSubOrderReviewForm'

const MAX_COMMENT_LENGTH = 2000

interface ReviewCommentFieldsProps {
  comment: string
  disabled?: boolean
  onCommentChange: (value: string) => void
  onToggleTag: (tag: string) => void
}

// Khối chọn thẻ nhận xét nhanh & ô nhập lời đánh giá kèm bộ đếm ký tự
export function ReviewCommentFields({
  comment,
  disabled = false,
  onCommentChange,
  onToggleTag,
}: ReviewCommentFieldsProps) {
  const quickTagButtons = REVIEW_QUICK_TAGS.map((tag) => {
    const isActive = comment.includes(tag)
    return (
      <button
        key={tag}
        type="button"
        disabled={disabled}
        onClick={() => onToggleTag(tag)}
        className={cn(
          'cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
          isActive
            ? 'border-primary bg-primary-light text-primary'
            : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
        )}
      >
        {tag}
      </button>
    )
  })

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">{quickTagButtons}</div>

      <div className="flex items-center justify-between">
        <Label htmlFor="sub-order-review-comment" className="text-xs">
          Nhận xét của bạn (không bắt buộc)
        </Label>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {comment.length}/{MAX_COMMENT_LENGTH}
        </span>
      </div>

      <Textarea
        id="sub-order-review-comment"
        rows={3}
        maxLength={MAX_COMMENT_LENGTH}
        disabled={disabled}
        value={comment}
        onChange={(e) => onCommentChange(e.target.value)}
        placeholder="Chất lượng sản phẩm, quy cách đóng gói, thời gian giao hàng..."
      />
    </div>
  )
}

