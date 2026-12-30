import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { getHtxCollections } from '../api/collectionsApi'
import type { HtxCollectionItem } from '../types/collection.types'

export type SellerCollectionTabFilter = 'ALL' | 'OPEN' | 'LIVE' | 'JOINED'

export interface SellerCollectionsStats {
  total: number
  open: number
  pendingProducts: number
  approvedProducts: number
}

// Hook tải danh sách chiến dịch mùa vụ dành cho Hợp tác xã (/seller/collections)
export function useSellerCollections() {
  const [collections, setCollections] = useState<HtxCollectionItem[]>([])
  const [tabFilter, setTabFilter] = useState<SellerCollectionTabFilter>('ALL')
  const [isLoading, setIsLoading] = useState(true)

  const fetchCollections = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await getHtxCollections()
      setCollections(data)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải danh sách chiến dịch mùa vụ'),
      )
      setCollections([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchCollections()
  }, [fetchCollections])

  const stats = useMemo<SellerCollectionsStats>(() => {
    const open = collections.filter((c) => c.computedStatus === 'OPEN').length
    const allSubs = collections.flatMap((c) => c.mySubmissions)
    return {
      total: collections.length,
      open,
      pendingProducts: allSubs.filter((s) => s.status === 'PENDING').length,
      approvedProducts: allSubs.filter((s) => s.status === 'APPROVED').length,
    }
  }, [collections])

  const filteredCollections = useMemo(() => {
    return collections.filter((item) => {
      if (tabFilter === 'OPEN') return item.computedStatus === 'OPEN'
      if (tabFilter === 'LIVE') return item.computedStatus === 'LIVE'
      if (tabFilter === 'JOINED') {
        return item.mySubmissions.some(
          (s) => s.status === 'PENDING' || s.status === 'APPROVED',
        )
      }
      return true
    })
  }, [collections, tabFilter])

  return {
    collections: filteredCollections,
    stats,
    tabFilter,
    isLoading,
    setTabFilter,
  }
}

