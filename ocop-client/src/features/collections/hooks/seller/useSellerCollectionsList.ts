import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { getHtxCollections } from '../../api/collectionsApi'
import type {
  HtxCollectionItem,
  SellerCollectionTabFilter,
} from '../../types/collection.types'
import {
  computeSellerCollectionsStats,
  filterSellerCollections,
} from '../../utils/sellerCollectionList.util'

const SELLER_COLLECTIONS_PAGE_SIZE = 5

// Hook quản lý trạng thái tab, tìm kiếm và phân trang cho Danh sách chiến dịch phía Seller (API thật)
export function useSellerCollectionsList() {
  const [allCollections, setAllCollections] = useState<HtxCollectionItem[]>([])
  const [tabFilter, setTabFilterState] =
    useState<SellerCollectionTabFilter>('ACTIVE')
  const [searchKeyword, setSearchKeywordState] = useState('')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      try {
        const items = await getHtxCollections()
        if (!cancelled) setAllCollections(items)
      } catch (err) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(err, 'Không thể tải danh sách chiến dịch'),
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(
    () => computeSellerCollectionsStats(allCollections),
    [allCollections],
  )

  const activeCount = useMemo(
    () => allCollections.filter((item) => item.computedStatus !== 'ENDED').length,
    [allCollections],
  )

  const filteredCollections = useMemo(
    () => filterSellerCollections(allCollections, tabFilter, searchKeyword),
    [allCollections, searchKeyword, tabFilter],
  )

  const totalFiltered = filteredCollections.length
  const totalPages = Math.max(
    1,
    Math.ceil(totalFiltered / SELLER_COLLECTIONS_PAGE_SIZE),
  )
  const safePage = Math.min(page, totalPages)

  const paginatedCollections = useMemo(() => {
    const start = (safePage - 1) * SELLER_COLLECTIONS_PAGE_SIZE
    return filteredCollections.slice(start, start + SELLER_COLLECTIONS_PAGE_SIZE)
  }, [filteredCollections, safePage])

  const setTabFilter = useCallback((nextTab: SellerCollectionTabFilter) => {
    setTabFilterState(nextTab)
    setPage(1)
  }, [])

  const setSearchKeyword = useCallback((keyword: string) => {
    setSearchKeywordState(keyword)
    setPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setTabFilterState('ACTIVE')
    setSearchKeywordState('')
    setPage(1)
  }, [])

  return {
    collections: paginatedCollections,
    totalCount: activeCount,
    page: safePage,
    limit: SELLER_COLLECTIONS_PAGE_SIZE,
    totalFiltered,
    stats,
    tabFilter,
    searchKeyword,
    isLoading,
    isFiltered: tabFilter !== 'ACTIVE' || searchKeyword.trim().length > 0,
    setPage,
    setTabFilter,
    setSearchKeyword,
    resetFilters,
  }
}
