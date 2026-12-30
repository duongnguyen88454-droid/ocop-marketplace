import { PaginationBar } from '@/components/ui/pagination-bar'

import { useCooperativeStories } from '../../../hooks/public/useCooperativeStories'
import { CooperativeStoryCard } from './story/CooperativeStoryCard'
import {
  CooperativeStoryEmpty,
  CooperativeStoryLoading,
} from './story/CooperativeStoryStates'

interface CooperativeStoryContentProps {
  coopId: string
  storySlug?: string | null
}

// Khu vực hiển thị danh sách Câu chuyện thương hiệu của HTX (tối đa 4 bài/trang + phân trang)
export function CooperativeStoryContent({
  coopId,
  storySlug,
}: CooperativeStoryContentProps) {
  const { stories, currentPage, totalPages, isLoading, setPage } =
    useCooperativeStories(coopId)

  if (isLoading) return <CooperativeStoryLoading />
  if (stories.length === 0) return <CooperativeStoryEmpty storySlug={storySlug} />

  const storyCards = stories.map((story) => (
    <CooperativeStoryCard key={story.id} story={story} />
  ))

  return (
    <div className="space-y-4">
      <div className="space-y-4">{storyCards}</div>

      {totalPages > 1 && (
        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
