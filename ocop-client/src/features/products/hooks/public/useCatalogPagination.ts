import { useEffect, useMemo, useState } from 'react'

const DEFAULT_PAGE_SIZE = 20 // Tối đa 20 sản phẩm / trang (5 dòng x 4 cột trên desktop)
const SIMULATED_FETCH_DELAY_MS = 350

// Hook phân trang số (tối đa 20 SP/trang) kèm trạng thái Skeleton khi đổi trang hoặc bộ lọc
export function useCatalogPagination<T extends { id: string }>(
  items: T[],
  pageSize = DEFAULT_PAGE_SIZE,
) {
  const [pageState, setPageState] = useState<{
    signature: string
    page: number
  }>({ signature: '', page: 1 })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const itemsSignature = useMemo(
    () => items.map((item) => item.id).join('|'),
    [items],
  )

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const rawPage =
    pageState.signature === itemsSignature ? pageState.page : 1
  const currentPage = Math.min(rawPage, totalPages)
  const requestKey = `${itemsSignature}::${currentPage}`
  const isLoading = loadedKey !== requestKey

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoadedKey(requestKey)
    }, SIMULATED_FETCH_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [requestKey])

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return items.slice(start, start + pageSize)
  }, [items, currentPage, pageSize])

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage))
    setPageState({ signature: itemsSignature, page: clamped })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return {
    paginatedItems,
    currentPage,
    totalPages,
    isLoading,
    onPageChange: handlePageChange,
  }
}

