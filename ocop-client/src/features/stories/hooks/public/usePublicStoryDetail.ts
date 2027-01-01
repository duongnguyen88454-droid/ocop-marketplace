import { useEffect, useState } from 'react'

import { trackEvent } from '@/features/analytics'
import { getApiErrorMessage } from '@/utils/apiError'

import { getPublicStories, getPublicStoryBySlug } from '../../api/storiesApi'
import type { PublicStoryDetail, PublicStorySummary } from '../../types/story.types'

interface StoryDetailState {
  resolvedSlug: string | null
  story: PublicStoryDetail | null
  relatedStories: PublicStorySummary[]
  error: string | null
}

// Hook lấy chi tiết 1 bài viết Story công khai theo slug + danh sách bài liên quan & ghi nhận STORY_VIEW
export function usePublicStoryDetail(slug: string) {
  const [state, setState] = useState<StoryDetailState>({
    resolvedSlug: null,
    story: null,
    relatedStories: [],
    error: null,
  })

  useEffect(() => {
    if (!slug) return
    let active = true

    void Promise.all([
      getPublicStoryBySlug(slug),
      getPublicStories({ page: 1, limit: 4 }).catch(() => ({
        items: [] as PublicStorySummary[],
        total: 0,
        page: 1,
      })),
    ])
      .then(([data, relatedRes]) => {
        if (!active) return
        const relatedStories = relatedRes.items
          .filter((item) => item.slug !== data.slug)
          .slice(0, 3)

        setState({
          resolvedSlug: slug,
          story: data,
          relatedStories,
          error: null,
        })
        trackEvent({
          eventType: 'STORY_VIEW',
          coopId: data.coopId ?? undefined,
          provinceCode: data.provinceCode ?? undefined,
          metadata: { storyId: data.id, slug: data.slug },
        })
      })
      .catch((error: unknown) => {
        if (!active) return
        setState({
          resolvedSlug: slug,
          story: null,
          relatedStories: [],
          error: getApiErrorMessage(error, 'Không tìm thấy câu chuyện này'),
        })
      })

    return () => {
      active = false
    }
  }, [slug])

  const isLoading = state.resolvedSlug !== slug
  return {
    story: isLoading ? null : state.story,
    relatedStories: isLoading ? [] : state.relatedStories,
    error: isLoading ? null : state.error,
    isLoading,
  }
}
