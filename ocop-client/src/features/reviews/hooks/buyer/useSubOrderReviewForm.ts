import { useCallback, useMemo, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { createSubOrderReview } from '../../api/reviewsApi'
import type { ReviewableSubOrderProduct } from '../../types/review.types'

export const REVIEW_QUICK_TAGS = [
  'Chất lượng chuẩn OCOP',
  'Đóng gói kỹ, nguyên vẹn',
  'Giao hàng đúng hẹn',
  'Hương vị thơm ngon',
] as const

interface UseSubOrderReviewFormParams {
  subOrderId: string
  products: ReviewableSubOrderProduct[]
  reviewedProductIds: string[]
  onReviewed: (productId: string) => void
  onClose: () => void
}

// Hook quản lý biểu mẫu đánh giá từng sản phẩm trong đơn con (đảm bảo mỗi sản phẩm chỉ gửi 1 lần)
export function useSubOrderReviewForm({
  subOrderId,
  products,
  reviewedProductIds,
  onReviewed,
  onClose,
}: UseSubOrderReviewFormParams) {
  const reviewedSet = useMemo(
    () => new Set(reviewedProductIds),
    [reviewedProductIds],
  )

  const firstUnreviewedId = useMemo(
    () =>
      products.find((item) => !reviewedSet.has(item.productId))?.productId ?? '',
    [products, reviewedSet],
  )

  const [selectedProductId, setSelectedProductId] = useState(firstUnreviewedId)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const activeProductId =
    selectedProductId && !reviewedSet.has(selectedProductId)
      ? selectedProductId
      : firstUnreviewedId

  const resetForm = useCallback(
    (nextProductId = firstUnreviewedId) => {
      setSelectedProductId(nextProductId)
      setRating(5)
      setComment('')
    },
    [firstUnreviewedId],
  )

  const toggleQuickTag = useCallback((tag: string) => {
    setComment((prev) => {
      const trimmed = prev.trim()
      if (trimmed.includes(tag)) {
        return trimmed
          .replace(tag, '')
          .replace(/\s*[.,]\s*[.,]\s*/g, '. ')
          .replace(/^[.,\s]+|[.,\s]+$/g, '')
      }
      const next = trimmed ? `${trimmed}. ${tag}` : tag
      return next.slice(0, 2000)
    })
  }, [])

  const submit = useCallback(async () => {
    if (!activeProductId || rating < 1 || isSubmitting) return

    setIsSubmitting(true)
    try {
      await createSubOrderReview(subOrderId, {
        productId: activeProductId,
        rating,
        comment: comment.trim() || undefined,
      })

      onReviewed(activeProductId)
      toast.success('Cảm ơn bạn đã đánh giá sản phẩm!')

      const nextUnreviewed = products.find(
        (item) =>
          item.productId !== activeProductId && !reviewedSet.has(item.productId),
      )

      if (nextUnreviewed) {
        resetForm(nextUnreviewed.productId)
      } else {
        resetForm('')
        onClose()
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        onReviewed(activeProductId)
      }
      toast.error(getApiErrorMessage(err, 'Không thể gửi đánh giá sản phẩm'))
    } finally {
      setIsSubmitting(false)
    }
  }, [
    activeProductId,
    rating,
    isSubmitting,
    subOrderId,
    comment,
    onReviewed,
    products,
    reviewedSet,
    resetForm,
    onClose,
  ])

  return {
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
  }
}
