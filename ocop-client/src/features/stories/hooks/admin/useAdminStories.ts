import { useEffect, useMemo, useState } from 'react'

import { MOCK_SELLER_STORIES_RESPONSE } from '@/mocks'

import { getManageStories } from '../../api/storiesApi'
import type { ManageStoryItem } from '../../types/story.types'

export type AdminStoryTabFilter =
  | 'ACTIVE'
  | 'PENDING'
  | 'PENDING_EDIT'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'ARCHIVED'

export interface AdminStoriesStats {
  total: number
  pending: number
  published: number
  rejectedOrArchived: number
}

// Cache nhẹ Stale-While-Revalidate trong RAM cho trang kiểm duyệt Admin
let adminStoriesCache: ManageStoryItem[] | null = null

interface AdminStoriesState {
  hasLoadedOnce: boolean
  stories: ManageStoryItem[]
}

// Hook tải danh sách & thống kê Câu chuyện HTX cho trang Kiểm duyệt Admin (/admin/stories)
export function useAdminStories() {
  const [tabFilter, setTabFilter] = useState<AdminStoryTabFilter>('ACTIVE')
  const [state, setState] = useState<AdminStoriesState>(() =>
    adminStoriesCache
      ? { hasLoadedOnce: true, stories: adminStoriesCache }
      : { hasLoadedOnce: false, stories: [] },
  )

  useEffect(() => {
    let active = true
    void getManageStories({ page: 1, limit: 50 })
      .then((res) => {
        if (!active) return
        adminStoriesCache = res.items
        setState({ hasLoadedOnce: true, stories: res.items })
      })
      .catch(() => {
        if (!active) return
        const fallback =
          adminStoriesCache ??
          MOCK_SELLER_STORIES_RESPONSE.items.filter((s) => s.status !== 'DRAFT')
        setState({ hasLoadedOnce: true, stories: fallback })
      })

    return () => {
      active = false
    }
  }, [])

  const isLoading = !state.hasLoadedOnce
  const allStories = useMemo(
    () => (isLoading ? [] : state.stories),
    [isLoading, state.stories],
  )

  const stats = useMemo<AdminStoriesStats>(() => {
    let pending = 0
    let published = 0
    let rejectedOrArchived = 0

    for (const story of allStories) {
      if (story.status === 'PENDING' || story.hasPendingEdit) pending += 1
      if (story.status === 'PUBLISHED') published += 1
      if (story.status === 'REJECTED' || story.status === 'ARCHIVED') {
        rejectedOrArchived += 1
      }
    }

    return {
      total: allStories.length,
      pending,
      published,
      rejectedOrArchived,
    }
  }, [allStories])

  const activeCount = useMemo(
    () => allStories.filter((s) => s.status !== 'ARCHIVED').length,
    [allStories],
  )

  const stories = useMemo(() => {
    if (tabFilter === 'ACTIVE') {
      return allStories.filter((s) => s.status !== 'ARCHIVED')
    }
    if (tabFilter === 'PENDING_EDIT') {
      return allStories.filter((s) => s.hasPendingEdit)
    }
    return allStories.filter((s) => s.status === tabFilter)
  }, [allStories, tabFilter])

  return {
    stories,
    activeCount,
    stats,
    tabFilter,
    isLoading,
    setTabFilter,
  }
}
