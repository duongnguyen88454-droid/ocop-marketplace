import { useEffect, useState } from 'react'

import { getPublicStories } from '@/features/stories/api/storiesApi'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

const PAGE_SIZE = 4

interface CooperativeStoriesState {
  resolvedKey: string | null
  items: PublicStorySummary[]
  total: number
}

// Hook tải danh sách câu chuyện công khai của 1 HTX có phân trang (4 bài/trang)
export function useCooperativeStories(coopId: string) {
  const [pageState, setPageState] = useState({ coopId, page: 1 })
  const currentPage = pageState.coopId === coopId ? pageState.page : 1
  const requestKey = `${coopId}:${currentPage}`

  const [state, setState] = useState<CooperativeStoriesState>({
    resolvedKey: null,
    items: [],
    total: 0,
  })

  useEffect(() => {
    if (!coopId) return
    let active = true

    void getPublicStories({ coopId, page: currentPage, limit: PAGE_SIZE })
      .then((res) => {
        if (!active) return
        setState({
          resolvedKey: requestKey,
          items: res.items,
          total: res.total,
        })
      })
      .catch(() => {
        if (!active) return
        setState({ resolvedKey: requestKey, items: [], total: 0 })
      })

    return () => {
      active = false
    }
  }, [coopId, currentPage, requestKey])

  const isLoading = state.resolvedKey !== requestKey

  return {
    stories: isLoading ? [] : state.items,
    currentPage,
    totalPages: Math.max(1, Math.ceil(state.total / PAGE_SIZE)),
    isLoading,
    setPage: (nextPage: number) => setPageState({ coopId, page: nextPage }),
  }
}

