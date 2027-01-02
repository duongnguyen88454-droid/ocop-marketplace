import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { PublicStorySummary } from '../../../../types/story.types'
import { StoryCard } from '../StoryCard'

interface StoryDetailRelatedSectionProps {
  stories: PublicStorySummary[]
}

// Khối "Câu chuyện liên quan" ở cuối trang chi tiết /stories/:slug (dùng chung Desktop & Mobile)
export function StoryDetailRelatedSection({
  stories,
}: StoryDetailRelatedSectionProps) {
  if (stories.length === 0) return null

  const relatedCards = stories.map((story) => (
    <StoryCard key={story.id} story={story} />
  ))

  return (
    <section
      aria-label="Câu chuyện liên quan"
      className="space-y-4 pt-2"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground sm:text-xl">
          Câu chuyện đặc sản khác
        </h2>
        <Link
          to="/stories"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-hover sm:text-sm"
        >
          <span>Xem tất cả</span>
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {relatedCards}
      </div>
    </section>
  )
}

