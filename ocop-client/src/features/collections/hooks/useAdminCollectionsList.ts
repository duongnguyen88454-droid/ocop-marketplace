import { useCallback, useMemo, useState } from 'react'

import { MOCK_ADMIN_COLLECTIONS } from '@/mocks'

import type {
  AdminCollectionItem,
  AdminCollectionTabFilter,
} from '../types/collection.types'
import {
  computeAdminCollectionsStats,
  filterAdminCollections,
} from '../utils/adminCollectionList.util'
import { useAdminCollectionMutations } from './useAdminCollectionMutations'

const ADMIN_COLLECTIONS_PAGE_SIZE = 5

// Hook điều phối danh sách, bộ lọc, phân trang và thao tác cho trang Bộ sưu tập dịp lễ Admin
export function useAdminCollectionsList() {
  const [allCollections, setAllCollections] = useState<AdminCollectionItem[]>(
    () => MOCK_ADMIN_COLLECTIONS,
  )
  const [tabFilter, setTabFilterState] =
    useState<AdminCollectionTabFilter>('ALL')
  const [searchKeyword, setSearchKeywordState] = useState('')
  const [page, setPage] = useState(1)
  const [isLoading] = useState(false)

  const stats = useMemo(
    () => computeAdminCollectionsStats(allCollections),
    [allCollections],
  )

  const filteredCollections = useMemo(
    () => filterAdminCollections(allCollections, tabFilter, searchKeyword),
    [allCollections, searchKeyword, tabFilter],
  )

  const totalFiltered = filteredCollections.length
  const totalPages = Math.max(
    1,
    Math.ceil(totalFiltered / ADMIN_COLLECTIONS_PAGE_SIZE),
  )
  const safePage = Math.min(page, totalPages)

  const paginatedCollections = useMemo(() => {
    const start = (safePage - 1) * ADMIN_COLLECTIONS_PAGE_SIZE
    return filteredCollections.slice(
      start,
      start + ADMIN_COLLECTIONS_PAGE_SIZE,
    )
  }, [filteredCollections, safePage])

  const setTabFilter = useCallback((nextTab: AdminCollectionTabFilter) => {
    setTabFilterState(nextTab)
    setPage(1)
  }, [])

  const setSearchKeyword = useCallback((keyword: string) => {
    setSearchKeywordState(keyword)
    setPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setTabFilterState('ALL')
    setSearchKeywordState('')
    setPage(1)
  }, [])

  const { publishDraft, toggleActive, deleteDraft } =
    useAdminCollectionMutations(setAllCollections)

  return {
    collections: paginatedCollections,
    page: safePage,
    limit: ADMIN_COLLECTIONS_PAGE_SIZE,
    totalFiltered,
    stats,
    tabFilter,
    searchKeyword,
    isLoading,
    isFiltered: tabFilter !== 'ALL' || searchKeyword.trim().length > 0,
    setPage,
    setTabFilter,
    setSearchKeyword,
    resetFilters,
    publishDraft,
    toggleActive,
    deleteDraft,
  }
}
