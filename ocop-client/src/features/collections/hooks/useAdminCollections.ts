import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  getAdminCollections,
  updateAdminCollection,
} from '../api/collectionsApi'
import type {
  AdminCollectionItem,
  CollectionComputedStatus,
} from '../types/collection.types'

export type AdminCollectionTabFilter = 'ALL' | CollectionComputedStatus

export interface AdminCollectionsStats {
  total: number
  open: number
  live: number
  pendingProducts: number
}

const PAGE_SIZE = 10

// Hook quản lý danh sách chiến dịch mùa vụ bên Admin (/admin/collections)
export function useAdminCollections() {
  const [tabFilter, setTabFilter] = useState<AdminCollectionTabFilter>('ALL')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<AdminCollectionItem[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [stats, setStats] = useState<AdminCollectionsStats>({
    total: 0,
    open: 0,
    live: 0,
    pendingProducts: 0,
  })

  const fetchCollections = useCallback(async () => {
    setIsLoading(true)
    try {
      // Khi đang ở tab ALL trang 1, dùng chung 1 lần gọi (limit=50) thay vì bắn trùng 2 request cùng lúc
      if (tabFilter === 'ALL' && page === 1) {
        const allRes = await getAdminCollections({ page: 1, limit: 50 })
        const all = allRes.items
        setItems(all.slice(0, PAGE_SIZE))
        setTotal(allRes.total)
        setStats({
          total: allRes.total,
          open: all.filter((c) => c.computedStatus === 'OPEN').length,
          live: all.filter((c) => c.computedStatus === 'LIVE').length,
          pendingProducts: all.reduce((sum, c) => sum + c.pendingCount, 0),
        })
        return
      }

      const pageRes = await getAdminCollections({
        status: tabFilter === 'ALL' ? undefined : tabFilter,
        page,
        limit: PAGE_SIZE,
      })

      setItems(pageRes.items)
      setTotal(pageRes.total)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải danh sách chiến dịch'),
      )
      setItems([])
      setTotal(0)
    } finally {
      setIsLoading(false)
    }
  }, [page, tabFilter])

  useEffect(() => {
    void fetchCollections()
  }, [fetchCollections])

  const handleToggleActive = useCallback(
    async (collection: AdminCollectionItem) => {
      setTogglingId(collection.id)
      try {
        await updateAdminCollection(collection.id, {
          isActive: !collection.isActive,
        })
        toast.success(
          collection.isActive
            ? `Đã tạm tắt chiến dịch "${collection.title}"`
            : `Đã kích hoạt chiến dịch "${collection.title}"`,
        )
        await fetchCollections()
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể cập nhật trạng thái chiến dịch'),
        )
      } finally {
        setTogglingId(null)
      }
    },
    [fetchCollections],
  )

  return {
    collections: items,
    stats,
    tabFilter,
    page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    isLoading,
    togglingId,
    setTabFilter: (next: AdminCollectionTabFilter) => {
      setTabFilter(next)
      setPage(1)
    },
    setPage,
    toggleActive: handleToggleActive,
  }
}

