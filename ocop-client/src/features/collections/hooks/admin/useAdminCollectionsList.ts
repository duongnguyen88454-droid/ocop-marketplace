import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { getAdminCollections } from '../../api/collectionsApi'
import type {
  AdminCollectionItem,
  AdminCollectionTabFilter,
} from '../../types/collection.types'
import {
  computeAdminCollectionsStats,
  filterAdminCollections,
} from '../../utils/adminCollectionList.util'
import { useAdminCollectionMutations } from './useAdminCollectionMutations'

const ADMIN_COLLECTIONS_PAGE_SIZE = 5

// Hook điều phối danh sách, bộ lọc, phân trang và thao tác API thật cho trang Bộ sưu tập dịp lễ Admin
export function useAdminCollectionsList() {
  const [allCollections, setAllCollections] = useState<AdminCollectionItem[]>(
    [],
  )
  const [tabFilter, setTabFilterState] =
    useState<AdminCollectionTabFilter>('ACTIVE')
  const [searchKeyword, setSearchKeywordState] = useState('')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      try {
        const res = await getAdminCollections({ page: 1, limit: 100 })
        if (!cancelled) {
          setAllCollections(res.items)
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(err, 'Không thể tải danh sách bộ sưu tập'),
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(
    () => computeAdminCollectionsStats(allCollections),
    [allCollections],
  )

  const activeCount = useMemo(
    () => allCollections.filter((item) => item.computedStatus !== 'ENDED').length,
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
    return filteredCollections.slice(start, start + ADMIN_COLLECTIONS_PAGE_SIZE)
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
    setTabFilterState('ACTIVE')
    setSearchKeywordState('')
    setPage(1)
  }, [])

  const { publishDraft, toggleActive, deleteDraft } =
    useAdminCollectionMutations(setAllCollections)

  return {
    collections: paginatedCollections,
    activeCount,
    page: safePage,
    limit: ADMIN_COLLECTIONS_PAGE_SIZE,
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
    publishDraft: (col: AdminCollectionItem) => void publishDraft(col),
    toggleActive: (col: AdminCollectionItem) => void toggleActive(col),
    deleteDraft: (col: AdminCollectionItem) => void deleteDraft(col),
  }
}
