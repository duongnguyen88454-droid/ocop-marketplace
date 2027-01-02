import type {
  ProductReviewSummary,
  ReviewSortOption,
} from '../../types/review.types'
import { ReviewStars } from './ReviewStars'

const REVIEW_SORT_LABELS: Record<ReviewSortOption, string> = {
  newest: 'Mới nhất',
  high: 'Đánh giá cao nhất',
  low: 'Đánh giá thấp nhất',
}

const SORT_ENTRIES = Object.entries(REVIEW_SORT_LABELS) as [
  ReviewSortOption,
  string,
][]

interface ReviewSummaryHeaderProps {
  headingId: string
  summary: ProductReviewSummary
  productName?: string
  sort: ReviewSortOption
  onSortChange: (next: ReviewSortOption) => void
}

// Tiêu đề khối đánh giá: điểm trung bình, số lượt đánh giá, tỷ lệ 5 sao và bộ chọn sắp xếp
export function ReviewSummaryHeader({
  headingId,
  summary,
  productName,
  sort,
  onSortChange,
}: ReviewSummaryHeaderProps) {
  const sortOptions = SORT_ENTRIES.map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ))

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h3 id={headingId} className="text-lg font-bold text-foreground">
          Đánh giá từ đối tác mua hàng
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
          <span className="text-xl font-bold text-foreground tabular-nums">
            {summary.averageRating.toFixed(1)}
          </span>
          <ReviewStars
            value={Math.round(summary.averageRating)}
            sizeClass="size-4"
          />
          <span>
            {summary.totalReviews} đánh giá
            {productName ? ` cho ${productName}` : ''}
            {summary.totalReviews > 0
              ? ` · ${Math.round(summary.fiveStarRate)}% đánh giá 5 sao`
              : ''}
          </span>
        </div>
      </div>

      <select
        aria-label="Sắp xếp đánh giá"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as ReviewSortOption)}
        className="h-9 cursor-pointer rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground"
      >
        {sortOptions}
      </select>
    </div>
  )
}
