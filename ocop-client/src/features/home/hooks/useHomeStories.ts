import { useEffect, useState } from 'react'

import { getPublicStories } from '@/features/stories/api/storiesApi'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

interface UseHomeStoriesResult {
  stories: PublicStorySummary[]
  isLoading: boolean
}

// Hook tải 1 lần duy nhất các Câu chuyện HTX đã xuất bản để dùng chung cho Hero Bento và Tạp chí OCOP
export function useHomeStories(): UseHomeStoriesResult {
  const [stories, setStories] = useState<PublicStorySummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    void getPublicStories({ page: 1, limit: 3 })
      .then((res) => {
        if (active) setStories(res.items)
      })
      .catch(() => {
        if (active) setStories([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { stories, isLoading }
}

