import {
  type SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { MOCK_SELLER_STORIES_RESPONSE } from '@/mocks'

import { getManageStories } from '../../api/storiesApi'
import {
  MAX_PENDING_REVIEWS_PER_COOP,
  type ManageStoryItem,
  type StoryStatus,
} from '../../types/story.types'
import {
  computeSellerStoriesStats,
  type SellerStoriesStats,
} from '../../utils/storyPinOptimistic'
import { useStoryPinToggle } from './useStoryPinToggle'

export type { SellerStoriesStats }
export type SellerStoryStatusFilter = 'ACTIVE' | StoryStatus

interface SellerStoriesCache {
  stories: ManageStoryItem[]
  pendingReviewCount: number
  maxPendingReviews: number
}

// Cache nhẹ Stale-While-Revalidate trong RAM: chuyển tab Sidebar quay lại là hiện bảng ngay 0ms, đồng thời làm mới ngầm
let sellerStoriesCache: SellerStoriesCache | null = null

interface SellerStoriesState extends SellerStoriesCache {
  hasLoadedOnce: boolean
}

// Hook điều phối danh sách Câu chuyện HTX, lọc tab trạng thái và gắn thao tác ghim Optimistic
export function useSellerStories() {
  const [statusFilter, setStatusFilter] =
    useState<SellerStoryStatusFilter>('ACTIVE')
  const [reloadNonce, setReloadNonce] = useState(0)

  const [state, setState] = useState<SellerStoriesState>(() =>
    sellerStoriesCache
      ? { ...sellerStoriesCache, hasLoadedOnce: true }
      : {
          hasLoadedOnce: false,
          stories: [],
          pendingReviewCount: 0,
          maxPendingReviews: MAX_PENDING_REVIEWS_PER_COOP,
        },
  )

  useEffect(() => {
    let active = true
    void getManageStories({ page: 1, limit: 50 })
      .then((res) => {
        if (!active) return
        const nextCache: SellerStoriesCache = {
          stories: res.items,
          pendingReviewCount: res.pendingReviewCount ?? 0,
          maxPendingReviews:
            res.maxPendingReviews ?? MAX_PENDING_REVIEWS_PER_COOP,
        }
        sellerStoriesCache = nextCache
        setState({ ...nextCache, hasLoadedOnce: true })
      })
      .catch(() => {
        if (!active) return
        const fallback: SellerStoriesCache = sellerStoriesCache ?? {
          stories: MOCK_SELLER_STORIES_RESPONSE.items,
          pendingReviewCount:
            MOCK_SELLER_STORIES_RESPONSE.pendingReviewCount ?? 0,
          maxPendingReviews: MOCK_SELLER_STORIES_RESPONSE.maxPendingReviews,
        }
        setState({ ...fallback, hasLoadedOnce: true })
      })

    return () => {
      active = false
    }
  }, [reloadNonce])

  const updateStories = useCallback(
    (updater: SetStateAction<ManageStoryItem[]>) => {
      setState((prev) => {
        const nextStories =
          typeof updater === 'function' ? updater(prev.stories) : updater
        sellerStoriesCache = {
          stories: nextStories,
          pendingReviewCount: prev.pendingReviewCount,
          maxPendingReviews: prev.maxPendingReviews,
        }
        return { ...prev, stories: nextStories }
      })
    },
    [],
  )

  const togglePin = useStoryPinToggle(updateStories)

  const isLoading = !state.hasLoadedOnce
  const allStories = useMemo(
    () => (isLoading ? [] : state.stories),
    [isLoading, state.stories],
  )

  const stats = useMemo(
    () => computeSellerStoriesStats(allStories),
    [allStories],
  )

  const activeCount = useMemo(
    () => allStories.filter((story) => story.status !== 'ARCHIVED').length,
    [allStories],
  )

  const stories = useMemo(
    () =>
      statusFilter === 'ACTIVE'
        ? allStories.filter((story) => story.status !== 'ARCHIVED')
        : allStories.filter((story) => story.status === statusFilter),
    [allStories, statusFilter],
  )

  return {
    stories,
    activeCount,
    stats,
    statusFilter,
    pendingReviewCount: state.pendingReviewCount,
    maxPendingReviews: state.maxPendingReviews,
    isLoading,
    setStatusFilter,
    togglePin,
    reload: () => setReloadNonce((n) => n + 1),
  }
}
