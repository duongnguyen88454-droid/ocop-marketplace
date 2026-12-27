import { useEffect, useState } from 'react'

import { getSearchSuggestions } from '../api/searchApi'
import type { SearchSuggestProductItem } from '../types/search.types'

const DEBOUNCE_MS = 250

interface SuggestState {
  resolvedKeyword: string
  products: SearchSuggestProductItem[]
}

// Hook gọi API gợi ý tìm kiếm có debounce 250ms + AbortController chống race condition
export function useSearchSuggest(keyword: string) {
  const trimmed = keyword.trim()
  const [state, setState] = useState<SuggestState>({
    resolvedKeyword: '',
    products: [],
  })

  useEffect(() => {
    if (!trimmed) return

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      void getSearchSuggestions(trimmed, controller.signal)
        .then((res) => {
          if (!controller.signal.aborted) {
            setState({ resolvedKeyword: trimmed, products: res.products })
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setState({ resolvedKeyword: trimmed, products: [] })
          }
        })
    }, DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed])

  const isLoading = Boolean(trimmed) && state.resolvedKeyword !== trimmed
  const products = trimmed && !isLoading ? state.products : []

  return {
    products,
    isLoading,
    hasSearched: Boolean(trimmed) && !isLoading,
  }
}

