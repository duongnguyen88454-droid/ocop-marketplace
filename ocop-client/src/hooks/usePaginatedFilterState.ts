import { useCallback, useMemo, useState } from 'react'

interface KeywordFilterBase {
  keyword: string
}

// Hook dùng chung cho mẫu bảng quản trị có bộ lọc nhấn Tìm kiếm + phân trang + reloadKey
export function usePaginatedFilterState<TFilter extends KeywordFilterBase>(
  initialFilter: TFilter,
) {
  const [filter, setFilter] = useState<TFilter>(initialFilter)
  const [appliedFilter, setAppliedFilter] = useState<TFilter>(initialFilter)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState('')

  const requestKey = useMemo(
    () => JSON.stringify({ appliedFilter, page, reloadKey }),
    [appliedFilter, page, reloadKey],
  )

  const isLoading = loadedKey !== requestKey

  const setFilterField = useCallback(
    <K extends keyof TFilter>(field: K, value: TFilter[K]) => {
      setFilter((prev) => ({ ...prev, [field]: value }))
    },
    [],
  )

  const handleSearch = useCallback(() => {
    setAppliedFilter({ ...filter, keyword: filter.keyword.trim() })
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }, [filter])

  const handleResetFilter = useCallback(() => {
    setFilter(initialFilter)
    setAppliedFilter(initialFilter)
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }, [initialFilter])

  const refresh = useCallback((resetPage = false) => {
    if (resetPage) setPage(1)
    setReloadKey((prev) => prev + 1)
  }, [])

  const markLoaded = useCallback((key: string) => {
    setLoadedKey(key)
  }, [])

  return {
    filter,
    appliedFilter,
    page,
    requestKey,
    isLoading,
    setPage,
    setFilterField,
    handleSearch,
    handleResetFilter,
    refresh,
    markLoaded,
  }
}

