import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { useSubOrderReviewForm } from '../../hooks/buyer/useSubOrderReviewForm'
import type { ReviewableSubOrderProduct } from '../../types/review.types'
import { ReviewCommentFields } from './ReviewCommentFields'
import { ReviewProductSelector } from './ReviewProductSelector'
import { ReviewStarPicker } from './ReviewStarPicker'

interface SubOrderReviewDialogProps {
  open: boolean
  mode: 'post-confirm' | 'manual'
  subOrderId: string
  cooperativeName: string
  products: ReviewableSubOrderProduct[]
  reviewedProductIds: string[]
  onOpenChange: (open: boolean) => void
  onReviewed: (productId: string) => void
}

// Dialog đánh giá sản phẩm ngay sau khi Buyer xác nhận nhận hàng hoặc mở lại từ đơn hàng
export function SubOrderReviewDialog({
  open,
  mode,
  subOrderId,
  cooperativeName,
  products,
  reviewedProductIds,
  onOpenChange,
  onReviewed,
}: SubOrderReviewDialogProps) {
  const {
    reviewedSet,
    activeProductId,
    rating,
    comment,
    isSubmitting,
    setSelectedProductId,
    setRating,
    setComment,
    resetForm,
    toggleQuickTag,
    submit,
  } = useSubOrderReviewForm({
    subOrderId,
    products,
    reviewedProductIds,
    onReviewed,
    onClose: () => onOpenChange(false),
  })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) resetForm()
    onOpenChange(nextOpen)
  }

  const title =
    mode === 'post-confirm'
      ? 'Xác nhận nhận hàng thành công'
      : 'Đánh giá sản phẩm đã mua'

  const description =
    mode === 'post-confirm'
      ? `Hãy chia sẻ cảm nhận về đặc sản từ ${cooperativeName}. Bạn có thể đánh giá ngay hoặc bỏ qua để đánh giá sau trên đơn hàng.`
      : `Chia sẻ trải nghiệm thực tế về sản phẩm từ ${cooperativeName}. Mỗi sản phẩm trong đơn chỉ đánh giá 1 lần.`

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <ReviewProductSelector
            products={products}
            reviewedSet={reviewedSet}
            selectedProductId={activeProductId}
            onSelect={setSelectedProductId}
            disabled={isSubmitting}
          />

          <div className="rounded-xl border border-border/70 bg-background/60 px-4 py-3">
            <ReviewStarPicker
              value={rating}
              onChange={setRating}
              disabled={isSubmitting}
            />
          </div>

          <ReviewCommentFields
            comment={comment}
            disabled={isSubmitting}
            onCommentChange={setComment}
            onToggleTag={toggleQuickTag}
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            {mode === 'post-confirm' ? 'Bỏ qua' : 'Đóng'}
          </Button>
          <Button
            type="button"
            disabled={isSubmitting || !activeProductId || rating < 1}
            onClick={() => void submit()}
          >
            {isSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
