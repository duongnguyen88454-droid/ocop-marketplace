import { useMemo, useState } from 'react'

const DEFAULT_PAGE_SIZE = 20 // Tối đa 20 sản phẩm / trang (5 dòng x 4 cột trên desktop)

// Hook phân trang số (tối đa 20 SP/trang) — phản hồi tức thì không tạo độ trễ giả
export function useCatalogPagination<T extends { id: string }>(
  items: T[],
  pageSize = DEFAULT_PAGE_SIZE,
) {
  const [pageState, setPageState] = useState<{
    signature: string
    page: number
  }>({ signature: '', page: 1 })

  const itemsSignature = useMemo(
    () => items.map((item) => item.id).join('|'),
    [items],
  )

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const rawPage =
    pageState.signature === itemsSignature ? pageState.page : 1
  const currentPage = Math.min(rawPage, totalPages)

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
    isLoading: false,
    onPageChange: handlePageChange,
  }
}
