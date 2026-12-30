import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

import type { ProductReviewItem } from '../../types/review.types'
import { ReviewAuthorColumn } from './ReviewAuthorColumn'
import { ReviewStars } from './ReviewStars'

interface ReviewItemCardProps {
  review: ProductReviewItem
  index: number
}

const MAX_PREVIEW_CHARS = 170

// Thẻ hiển thị 1 đánh giá từ đối tác mua hàng B2B
export function ReviewItemCard({ review, index }: ReviewItemCardProps) {
  const reduce = !!useReducedMotion()
  const [expanded, setExpanded] = useState(false)

  const isLong = review.body.length > MAX_PREVIEW_CHARS
  const displayBody =
    isLong && !expanded
      ? `${review.body.slice(0, MAX_PREVIEW_CHARS).trimEnd()}…`
      : review.body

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
        <ReviewAuthorColumn
          author={review.author}
          location={review.location}
          verified={review.verified}
        />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <ReviewStars value={review.rating} />
            <span className="text-xs text-muted-foreground tabular-nums">
              {review.date} · {review.variant}
            </span>
          </div>

          <h4 className="mt-2 text-sm font-bold text-foreground">
            {review.title}
          </h4>

          <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
            {displayBody}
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

          {review.photo && (
            <div className="mt-3 size-20 overflow-hidden rounded-xl bg-muted">
              <img
                src={review.photo}
                alt={`Ảnh thực tế từ ${review.author}`}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </motion.li>
  )
}
