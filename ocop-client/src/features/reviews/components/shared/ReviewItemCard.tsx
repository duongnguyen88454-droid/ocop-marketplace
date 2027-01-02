import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

import type { ProductReview } from '../../types/review.types'
import { ReviewAuthorColumn } from './ReviewAuthorColumn'
import { ReviewStars } from './ReviewStars'

interface ReviewItemCardProps {
  review: ProductReview
  index: number
}

const MAX_PREVIEW_CHARS = 180

function formatReviewDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

// Thẻ hiển thị 1 đánh giá thực tế từ đối tác đã mua hàng
export function ReviewItemCard({ review, index }: ReviewItemCardProps) {
  const reduce = !!useReducedMotion()
  const [expanded, setExpanded] = useState(false)

  const authorName = review.buyerName?.trim() || 'Đối tác OCOP'
  const commentText = review.comment?.trim() ?? ''
  const isLong = commentText.length > MAX_PREVIEW_CHARS
  const displayComment =
    isLong && !expanded
      ? `${commentText.slice(0, MAX_PREVIEW_CHARS).trimEnd()}…`
      : commentText

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{
        duration: 0.25,
        delay: reduce ? 0 : Math.min(index, 4) * 0.04,
      }}
      className="border-t border-border/60 py-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[220px_minmax(0,1fr)]">
        <ReviewAuthorColumn author={authorName} verified />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <ReviewStars value={review.rating} />
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatReviewDate(review.createdAt)}
            </span>
          </div>

          {displayComment ? (
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
              {displayComment}
              {isLong && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="ml-1.5 cursor-pointer text-xs font-semibold text-primary hover:underline"
                >
                  {expanded ? 'Thu gọn' : 'Xem thêm'}
                </button>
              )}
            </p>
          ) : (
            <p className="mt-2 text-xs italic text-muted-foreground">
              Người mua chỉ chấm điểm sao và không để lại nhận xét chi tiết.
            </p>
          )}
        </div>
      </div>
    </motion.li>
  )
}
