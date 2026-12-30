import { useId } from 'react'
import { AnimatePresence } from 'motion/react'

import { MOCK_PRODUCT_REVIEWS } from '@/mocks'

import { useProductReviews } from '../../hooks/useProductReviews'
import type { ProductReviewItem } from '../../types/review.types'
import { ReviewEmptyState } from './ReviewEmptyState'
import { ReviewItemCard } from './ReviewItemCard'
import { ReviewSummaryHeader } from './ReviewSummaryHeader'

interface ProductReviewsSectionProps {
  productName?: string
  reviews?: ProductReviewItem[]
  pageSize?: number
}

// Khối Đánh giá sản phẩm OCOP (tạm dùng dữ liệu mock)
export function ProductReviewsSection({
  productName,
  reviews = MOCK_PRODUCT_REVIEWS,
  pageSize = 4,
}: ProductReviewsSectionProps) {
  const uid = useId()
  const headingId = `${uid}-reviews-heading`

  const {
    sort,
    shown,
    averageRating,
    sortedReviews,
    visibleReviews,
    remainingCount,
    changeSort,
    loadMore,
  } = useProductReviews({ reviews, pageSize })

  const reviewCards = visibleReviews.map((review, index) => (
    <ReviewItemCard key={review.id} review={review} index={index} />
  ))

  return (
    <section className="w-full" aria-labelledby={headingId}>
      <ReviewSummaryHeader
        headingId={headingId}
        averageRating={averageRating}
        totalCount={reviews.length}
        productName={productName}
        sort={sort}
        onSortChange={changeSort}
      />

      {sortedReviews.length === 0 ? (
        <ReviewEmptyState />
      ) : (
        <>
          <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
            Hiển thị {Math.min(shown, sortedReviews.length)} trên{' '}
            {sortedReviews.length} đánh giá
          </p>

          <ul className="mt-3 list-none p-0">
            <AnimatePresence initial={false} mode="popLayout">
              {reviewCards}
            </AnimatePresence>
          </ul>

          {remainingCount > 0 && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={loadMore}
                className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-border/70 bg-card px-5 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
              >
                Xem thêm đánh giá ({remainingCount})
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
