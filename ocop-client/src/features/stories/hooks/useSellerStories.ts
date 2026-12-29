import { useEffect, useMemo, useState } from 'react'

import { MOCK_SELLER_STORIES_RESPONSE } from '@/mocks'

import { getManageStories } from '../api/storiesApi'
import {
  MAX_PENDING_REVIEWS_PER_COOP,
  type ManageStoryItem,
  type StoryStatus,
} from '../types/story.types'

export type SellerStoryStatusFilter = 'ALL' | StoryStatus

export interface SellerStoriesStats {
  total: number
  published: number
  pending: number
  draft: number
  rejected: number
}

interface SellerStoriesState {
  resolvedNonce: number | null
  stories: ManageStoryItem[]
  pendingReviewCount: number
  maxPendingReviews: number
}

// Hook tải danh sách Câu chuyện HTX và thống kê số lượng theo từng trạng thái
export function useSellerStories() {
  const [statusFilter, setStatusFilter] =
    useState<SellerStoryStatusFilter>('ALL')
  const [reloadNonce, setReloadNonce] = useState(0)

  const [state, setState] = useState<SellerStoriesState>({
    resolvedNonce: null,
    stories: [],
    pendingReviewCount: 0,
    maxPendingReviews: MAX_PENDING_REVIEWS_PER_COOP,
  })

  useEffect(() => {
    let active = true
    void getManageStories({ page: 1, limit: 50 })
      .then((res) => {
        if (!active) return
        setState({
          resolvedNonce: reloadNonce,
          stories: res.items,
          pendingReviewCount: res.pendingReviewCount ?? 0,
          maxPendingReviews:
            res.maxPendingReviews ?? MAX_PENDING_REVIEWS_PER_COOP,
        })
      })
      .catch(() => {
        if (!active) return
        // Tạm fallback dữ liệu mock trong src/mocks khi BE /api/v1/stories/manage chưa sẵn sàng
        setState({
          resolvedNonce: reloadNonce,
          stories: MOCK_SELLER_STORIES_RESPONSE.items,
          pendingReviewCount:
            MOCK_SELLER_STORIES_RESPONSE.pendingReviewCount ?? 0,
          maxPendingReviews: MOCK_SELLER_STORIES_RESPONSE.maxPendingReviews,
        })
      })

    return () => {
      active = false
    }
  }, [reloadNonce])

  const isLoading = state.resolvedNonce !== reloadNonce
  const allStories = useMemo(
    () => (isLoading ? [] : state.stories),
    [isLoading, state.stories],
  )

  const stats = useMemo<SellerStoriesStats>(() => {
    let published = 0
    let pending = 0
    let draft = 0
    let rejected = 0

    for (const story of allStories) {
      if (story.status === 'PUBLISHED') published += 1
      else if (story.status === 'PENDING') pending += 1
      else if (story.status === 'DRAFT') draft += 1
      else if (story.status === 'REJECTED') rejected += 1
    }

    return {
      total: allStories.length,
      published,
      pending,
      draft,
      rejected,
    }
  }, [allStories])

  const stories = useMemo(
    () =>
      statusFilter === 'ALL'
        ? allStories
        : allStories.filter((story) => story.status === statusFilter),
    [allStories, statusFilter],
  )

  return {
    stories,
    stats,
    statusFilter,
    pendingReviewCount: state.pendingReviewCount,
    maxPendingReviews: state.maxPendingReviews,
    isLoading,
    setStatusFilter,
    reload: () => setReloadNonce((n) => n + 1),
  }
}
