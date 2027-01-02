import { useCallback, useEffect, useState } from 'react'

import { getApiErrorMessage } from '@/utils/apiError'

import { getProductReviews } from '../api/reviewsApi'
import type {
  ProductReview,
  ProductReviewSummary,
  ReviewSortOption,
} from '../types/review.types'

const EMPTY_SUMMARY: ProductReviewSummary = {
  averageRating: 0,
  totalReviews: 0,
  fiveStarCount: 0,
  fiveStarRate: 0,
}

interface UseProductReviewsParams {
  productId: string
  pageSize: number
}

interface ReviewsFetchState {
  requestKey: string
  items: ProductReview[]
  total: number
  summary: ProductReviewSummary
  error: string | null
}

// Hook tải danh sách đánh giá công khai của sản phẩm từ API thật kèm sắp xếp và tải thêm theo trang
export function useProductReviews({
  productId,
  pageSize,
}: UseProductReviewsParams) {
  const [sort, setSort] = useState<ReviewSortOption>('newest')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  const currentKey = `${productId}:${sort}:${page}:${pageSize}:${reloadKey}`
  const [state, setState] = useState<ReviewsFetchState>({
    requestKey: '',
    items: [],
    total: 0,
    summary: EMPTY_SUMMARY,
    error: null,
  })

  useEffect(() => {
    const controller = new AbortController()
    const isFirstPage = page === 1

    void getProductReviews(
      productId,
      { sort, page, limit: pageSize },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return
        setState((prev) => ({
          requestKey: currentKey,
          items: isFirstPage ? res.items : [...prev.items, ...res.items],
          total: res.total,
          summary: res.summary,
          error: null,
        }))
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setState((prev) => ({
          ...prev,
          requestKey: currentKey,
          error: getApiErrorMessage(err, 'Không thể tải danh sách đánh giá'),
        }))
      })

    return () => {
      controller.abort()
    }
  }, [productId, sort, page, pageSize, currentKey])

  const changeSort = useCallback((next: ReviewSortOption) => {
    setSort(next)
    setPage(1)
  }, [])

  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1)
  }, [])

  const retry = useCallback(() => {
    setReloadKey((prev) => prev + 1)
  }, [])

  const isPending = state.requestKey !== currentKey
  const isLoading = isPending && page === 1
  const isLoadingMore = isPending && page > 1
  const remainingCount = Math.max(0, state.total - state.items.length)

  return {
    sort,
    items: state.items,
    total: state.total,
    summary: state.summary,
    isLoading,
    isLoadingMore,
    error: state.error,
    remainingCount,
    changeSort,
    loadMore,
    retry,
  }
}
