import { useEffect, useState } from 'react'

import type { VietnamRegion } from '@/constants/vietnamProvinces'

import { getPublicStories } from '../../api/storiesApi'
import type { PublicStorySummary } from '../../types/story.types'

interface PublicStoriesState {
  resolvedKey: string | null
  items: PublicStorySummary[]
  total: number
}

// Hook tải danh sách bài viết công khai trên trang /stories theo vùng miền, từ khóa và trang
export function usePublicStories() {
  const [region, setRegion] = useState<VietnamRegion | null>(null)
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)

  const trimmedKeyword = keyword.trim()
  const requestKey = `${region ?? 'ALL'}:${trimmedKeyword}:${page}`

  const [state, setState] = useState<PublicStoriesState>({
    resolvedKey: null,
    items: [],
    total: 0,
  })

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(
      () => {
        void getPublicStories({
          region: region ?? undefined,
          keyword: trimmedKeyword || undefined,
          page,
          limit: 11,
        })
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
      },
      trimmedKeyword ? 250 : 0,
    )

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, region, requestKey, trimmedKeyword])

  const isLoading = state.resolvedKey !== requestKey

  return {
    stories: isLoading ? [] : state.items,
    total: state.total,
    region,
    keyword,
    page,
    totalPages: Math.max(1, Math.ceil(state.total / 11)),
    isLoading,
    setRegion: (next: VietnamRegion | null) => {
      setRegion(next)
      setPage(1)
    },
    setKeyword: (next: string) => {
      setKeyword(next)
      setPage(1)
    },
    setPage,
  }
}

