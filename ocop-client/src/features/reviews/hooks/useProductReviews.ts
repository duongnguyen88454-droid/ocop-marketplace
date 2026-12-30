import { useMemo, useState } from 'react'

import type { ProductReviewItem, ReviewSortOption } from '../types/review.types'

interface UseProductReviewsParams {
  reviews: ProductReviewItem[]
  pageSize: number
}

// Quản lý sắp xếp và phân trang cho danh sách đánh giá sản phẩm
export function useProductReviews({
  reviews,
  pageSize,
}: UseProductReviewsParams) {
  const [sort, setSort] = useState<ReviewSortOption>('newest')
  const [shown, setShown] = useState(pageSize)

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0
    return reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
  }, [reviews])

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => {
      if (sort === 'high') return b.rating - a.rating || b.order - a.order
      if (sort === 'low') return a.rating - b.rating || b.order - a.order
      return b.order - a.order
    })
  }, [reviews, sort])

  const visibleReviews = sortedReviews.slice(0, shown)
  const remainingCount = Math.max(0, sortedReviews.length - shown)

  const changeSort = (next: ReviewSortOption) => {
    setSort(next)
    setShown(pageSize)
  }

  const loadMore = () => setShown((prev) => prev + pageSize)

  return {
    sort,
    shown,
    averageRating,
    sortedReviews,
    visibleReviews,
    remainingCount,
    changeSort,
    loadMore,
  }
}
