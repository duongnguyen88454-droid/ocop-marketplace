import { useId } from 'react'
import { AnimatePresence } from 'motion/react'

import { Button } from '@/components/ui/button'

import { useProductReviews } from '../../hooks/useProductReviews'
import { ReviewEmptyState } from './ReviewEmptyState'
import { ReviewItemCard } from './ReviewItemCard'
import { ReviewListSkeleton } from './ReviewListSkeleton'
import { ReviewSummaryHeader } from './ReviewSummaryHeader'

interface ProductReviewsSectionProps {
  productId: string
  productName?: string
  pageSize?: number
}

// Khối Đánh giá sản phẩm OCOP nối trực tiếp GET /api/v1/products/:productId/reviews
export function ProductReviewsSection({
  productId,
  productName,
  pageSize = 6,
}: ProductReviewsSectionProps) {
  const uid = useId()
  const headingId = `${uid}-reviews-heading`

  const {
    sort,
    items,
    total,
    summary,
    isLoading,
    isLoadingMore,
    error,
    remainingCount,
    changeSort,
    loadMore,
    retry,
  } = useProductReviews({ productId, pageSize })

  if (isLoading) {
    return (
      <section className="w-full" aria-busy="true">
        <ReviewListSkeleton />
      </section>
    )
  }

  if (error && items.length === 0) {
    return (
      <section className="w-full rounded-xl border border-border/70 bg-muted/30 p-6 text-center">
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={retry}
          className="mt-3"
        >
          Thử tải lại
        </Button>
      </section>
    )
  }

  const reviewCards = items.map((review, index) => (
    <ReviewItemCard key={review.id} review={review} index={index} />
  ))

  return (
    <section className="w-full" aria-labelledby={headingId}>
      <ReviewSummaryHeader
        headingId={headingId}
        summary={summary}
        productName={productName}
        sort={sort}
        onSortChange={changeSort}
      />

      {total === 0 ? (
        <ReviewEmptyState />
      ) : (
        <>
          <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
            Hiển thị {items.length} trên {total} đánh giá
          </p>

          <ul className="mt-3 list-none p-0">
            <AnimatePresence initial={false} mode="popLayout">
              {reviewCards}
            </AnimatePresence>
          </ul>

          {remainingCount > 0 && (
            <div className="pt-2 text-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoadingMore}
                onClick={loadMore}
                className="rounded-xl px-5 text-xs font-semibold"
              >
                {isLoadingMore
                  ? 'Đang tải thêm...'
                  : `Xem thêm đánh giá (${remainingCount})`}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
