import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { getHtxInventorySummary } from '../../api/batchesApi'
import type {
  ProductInventoryStatus,
  ProductInventorySummary,
  SellerInventoryFilter,
} from '../../types/batch.types'

const INITIAL_FILTER: SellerInventoryFilter = {
  keyword: '',
  inventoryStatus: 'ALL',
  hasExpiringSoon: false,
}

const DEFAULT_LIMIT = 10

// Hook quản lý danh sách tổng quan tồn kho theo sản phẩm của HTX (GET /htx/batches)
export function useSellerInventoryList() {
  const [items, setItems] = useState<ProductInventorySummary[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<SellerInventoryFilter>(INITIAL_FILTER)
  const [appliedFilter, setAppliedFilter] =
    useState<SellerInventoryFilter>(INITIAL_FILTER)
  const [reloadKey, setReloadKey] = useState(0)

  const refreshList = useCallback((resetPage = false) => {
    if (resetPage) setPage(1)
    setReloadKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    const fetchInventory = async () => {
      setIsLoading(true)
      try {
        const res = await getHtxInventorySummary({
          keyword: appliedFilter.keyword.trim() || undefined,
          inventoryStatus:
            appliedFilter.inventoryStatus === 'ALL'
              ? undefined
              : appliedFilter.inventoryStatus,
          hasExpiringSoon: appliedFilter.hasExpiringSoon || undefined,
          page,
          limit: DEFAULT_LIMIT,
        })
        if (!active) return
        setItems(res.items)
        setTotal(res.total)
      } catch (err) {
        if (!active) return
        toast.error(
          getApiErrorMessage(err, 'Không thể tải danh sách tồn kho lô hàng'),
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchInventory()
    return () => {
      active = false
    }
  }, [appliedFilter, page, reloadKey])

  const handleKeywordChange = (keyword: string) =>
    setFilter((prev) => ({ ...prev, keyword }))

  const handleStatusChange = (inventoryStatus: ProductInventoryStatus | 'ALL') => {
    const next = { ...filter, inventoryStatus }
    setFilter(next)
    setAppliedFilter(next)
    setPage(1)
  }

  const handleToggleExpiringSoon = () => {
    const next = { ...filter, hasExpiringSoon: !filter.hasExpiringSoon }
    setFilter(next)
    setAppliedFilter(next)
    setPage(1)
  }

  const handleSearch = () => {
    setAppliedFilter(filter)
    setPage(1)
  }

  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setAppliedFilter(INITIAL_FILTER)
    setPage(1)
  }

  return {
    items,
    total,
    page,
    limit: DEFAULT_LIMIT,
    isLoading,
    filter,
    setPage,
    refreshList,
    handleKeywordChange,
    handleStatusChange,
    handleToggleExpiringSoon,
    handleSearch,
    handleResetFilter,
  }
}

