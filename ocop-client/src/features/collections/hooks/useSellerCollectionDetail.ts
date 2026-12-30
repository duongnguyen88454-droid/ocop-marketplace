import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import { getHtxProducts } from '@/features/products/api/htxProductsApi'
import type { HtxProductSummary } from '@/features/products/types/product.types'
import { getApiErrorMessage } from '@/utils/apiError'

import {
  getHtxCollections,
  submitHtxCollectionProducts,
  withdrawHtxCollectionProduct,
} from '../api/collectionsApi'
import type { HtxCollectionItem } from '../types/collection.types'

// Hook quản lý trang chi tiết chiến dịch & đăng ký/rút sản phẩm của HTX (/seller/collections/:collectionId)
export function useSellerCollectionDetail(collectionId?: string) {
  const [collection, setCollection] = useState<HtxCollectionItem | null>(null)
  const [htxProducts, setHtxProducts] = useState<HtxProductSummary[]>([])
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null)

  const fetchDetail = useCallback(async () => {
    if (!collectionId) {
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    try {
      const [colList, productsRes] = await Promise.all([
        getHtxCollections(),
        getHtxProducts({
          page: 1,
          limit: 50,
          isActive: true,
          certificateStatus: 'APPROVED',
        }),
      ])
      setCollection(colList.find((c) => c.id === collectionId) ?? null)
      setHtxProducts(productsRes.items)
      setSelectedProductIds([])
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải chi tiết chiến dịch'),
      )
    } finally {
      setIsLoading(false)
    }
  }, [collectionId])

  useEffect(() => {
    void fetchDetail()
  }, [fetchDetail])

  const activeSubmittedIds = useMemo(() => {
    if (!collection) return new Set<string>()
    return new Set(
      collection.mySubmissions
        .filter((s) => s.status === 'PENDING' || s.status === 'APPROVED')
        .map((s) => s.productId),
    )
  }, [collection])

  const remainingQuota = useMemo(() => {
    if (!collection) return 0
    return Math.max(
      0,
      collection.maxProductsPerCoop - activeSubmittedIds.size,
    )
  }, [activeSubmittedIds.size, collection])

  const selectableProducts = useMemo(() => {
    return htxProducts.filter((p) => !activeSubmittedIds.has(p.id))
  }, [activeSubmittedIds, htxProducts])

  const toggleProduct = useCallback(
    (productId: string) => {
      setSelectedProductIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId)
        }
        if (prev.length >= remainingQuota) {
          toast.error(
            `Bạn chỉ còn thể đăng ký tối đa ${remainingQuota} sản phẩm cho chiến dịch này`,
          )
          return prev
        }
        return [...prev, productId]
      })
    },
    [remainingQuota],
  )

  const submitSelected = useCallback(async () => {
    if (!collectionId || selectedProductIds.length === 0) return
    setIsSubmitting(true)
    try {
      await submitHtxCollectionProducts(collectionId, {
        productIds: selectedProductIds,
      })
      toast.success(
        `Đã gửi đăng ký ${selectedProductIds.length} sản phẩm chờ Admin duyệt`,
      )
      await fetchDetail()
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể đăng ký sản phẩm vào chiến dịch'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }, [collectionId, fetchDetail, selectedProductIds])

  const withdrawProduct = useCallback(
    async (productId: string) => {
      if (!collectionId) return
      setWithdrawingId(productId)
      try {
        await withdrawHtxCollectionProduct(collectionId, productId)
        toast.success('Đã rút sản phẩm khỏi chiến dịch và mở khóa chỉnh sửa')
        await fetchDetail()
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể rút sản phẩm khỏi chiến dịch'),
        )
      } finally {
        setWithdrawingId(null)
      }
    },
    [collectionId, fetchDetail],
  )

  return {
    collection,
    selectableProducts,
    selectedProductIds,
    remainingQuota,
    isLoading,
    isSubmitting,
    withdrawingId,
    toggleProduct,
    submitSelected,
    withdrawProduct,
  }
}

