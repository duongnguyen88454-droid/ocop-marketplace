import { useEffect, useState } from 'react'

import { trackEvent } from '@/features/analytics'
import { getApiErrorMessage } from '@/utils/apiError'

import { getPublicStoryBySlug } from '../api/storiesApi'
import type { PublicStoryDetail } from '../types/story.types'

interface StoryDetailState {
  resolvedSlug: string | null
  story: PublicStoryDetail | null
  error: string | null
}

// Hook lấy chi tiết 1 bài viết Story công khai theo slug & ghi nhận STORY_VIEW vào ocop_analytics
export function usePublicStoryDetail(slug: string) {
  const [state, setState] = useState<StoryDetailState>({
    resolvedSlug: null,
    story: null,
    error: null,
  })

  useEffect(() => {
    if (!slug) return
    let active = true

    void getPublicStoryBySlug(slug)
      .then((data) => {
        if (!active) return
        setState({ resolvedSlug: slug, story: data, error: null })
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
    error: isLoading ? null : state.error,
    isLoading,
  }
}

