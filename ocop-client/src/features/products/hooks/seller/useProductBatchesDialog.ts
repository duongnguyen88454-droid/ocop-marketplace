import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  createHtxBatch,
  deleteHtxBatch,
  getProductBatches,
  updateHtxBatch,
} from '../../api/batchesApi'
import type {
  BatchStockStatus,
  CreateBatchPayload,
  ProductBatch,
  ProductBatchesFilter,
  UpdateBatchQuantityPayload,
} from '../../types/batch.types'

const INITIAL_FILTER: ProductBatchesFilter = {
  keyword: '',
  stockStatus: 'ALL',
}

const DEFAULT_LIMIT = 10

// Hook quản lý danh sách lô hàng & thao tác thêm/sửa/xóa lô của 1 sản phẩm
export function useProductBatchesDialog(
  productId: string | null,
  onInventoryMutated?: () => void,
) {
  const [batches, setBatches] = useState<ProductBatch[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [isMutating, setIsMutating] = useState(false)
  const [filter, setFilter] = useState<ProductBatchesFilter>(INITIAL_FILTER)
  const [appliedFilter, setAppliedFilter] =
    useState<ProductBatchesFilter>(INITIAL_FILTER)
  const [reloadKey, setReloadKey] = useState(0)

  const refreshBatches = useCallback(() => {
    setReloadKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    if (!productId) {
      setBatches([])
      setTotal(0)
      return
    }

    let active = true

    const fetchBatches = async () => {
      setIsLoading(true)
      try {
        const res = await getProductBatches(productId, {
          keyword: appliedFilter.keyword.trim() || undefined,
          stockStatus:
            appliedFilter.stockStatus === 'ALL'
              ? undefined
              : appliedFilter.stockStatus,
          page,
          limit: DEFAULT_LIMIT,
        })
        if (!active) return
        setBatches(res.items)
        setTotal(res.total)
      } catch (err) {
        if (!active) return
        toast.error(
          getApiErrorMessage(err, 'Không thể tải danh sách lô hàng sản phẩm'),
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchBatches()
    return () => {
      active = false
    }
  }, [productId, appliedFilter, page, reloadKey])

  const resetDialogState = useCallback(() => {
    setFilter(INITIAL_FILTER)
    setAppliedFilter(INITIAL_FILTER)
    setPage(1)
  }, [])

  const handleStatusChange = (stockStatus: BatchStockStatus | 'ALL') => {
    const next = { ...filter, stockStatus }
    setFilter(next)
    setAppliedFilter(next)
    setPage(1)
  }

  const handleSearch = () => {
    setAppliedFilter(filter)
    setPage(1)
  }

  const handleCreateBatch = async (
    targetProductId: string,
    payload: CreateBatchPayload,
  ) => {
    setIsMutating(true)
    try {
      await createHtxBatch(targetProductId, payload)
      toast.success('Đã nhập lô hàng mới thành công')
      refreshBatches()
      onInventoryMutated?.()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể nhập lô hàng mới'))
      throw err
    } finally {
      setIsMutating(false)
    }
  }

  const handleUpdateQty = async (
    batchId: string,
    payload: UpdateBatchQuantityPayload,
  ) => {
    setIsMutating(true)
    try {
      await updateHtxBatch(batchId, payload)
      toast.success('Đã cập nhật tồn kho lô hàng')
      refreshBatches()
      onInventoryMutated?.()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể cập nhật tồn kho lô hàng'))
      throw err
    } finally {
      setIsMutating(false)
    }
  }

  const handleDeleteBatch = async (batchId: string) => {
    setIsMutating(true)
    try {
      await deleteHtxBatch(batchId)
      toast.success('Đã xóa lô hàng')
      refreshBatches()
      onInventoryMutated?.()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể xóa lô hàng này'))
      throw err
    } finally {
      setIsMutating(false)
    }
  }

  return {
    batches,
    total,
    page,
    limit: DEFAULT_LIMIT,
    isLoading,
    isMutating,
    filter,
    setPage,
    setKeyword: (keyword: string) =>
      setFilter((prev) => ({ ...prev, keyword })),
    handleStatusChange,
    handleSearch,
    resetDialogState,
    handleCreateBatch,
    handleUpdateQty,
    handleDeleteBatch,
  }
}

