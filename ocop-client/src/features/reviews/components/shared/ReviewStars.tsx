import { StarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface ReviewStarsProps {
  value: number
  sizeClass?: string
}

// Dãy 5 ngôi sao đánh giá chuẩn màu vàng đồng OCOP (#A6822A)
export function ReviewStars({
  value,
  sizeClass = 'size-3.5',
}: ReviewStarsProps) {
  const starNodes = [1, 2, 3, 4, 5].map((index) => (
    <StarIcon
      key={index}
      className={cn(
        sizeClass,
        index <= value
          ? 'fill-[#A6822A] text-[#A6822A]'
          : 'fill-transparent text-[#A6822A]/40',
      )}
    />
  ))

  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${value} trên 5 sao`}
    >
      {starNodes}
    </span>
  )
}

