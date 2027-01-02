import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import { getHtxInventorySummary } from '@/features/products/api/batchesApi'
import { getHtxProducts } from '@/features/products/api/htxProductsApi'
import { getApiErrorMessage } from '@/utils/apiError'

import {
  getHtxCollections,
  submitHtxCollectionProducts,
  withdrawHtxCollectionProduct,
} from '../../api/collectionsApi'
import type {
  CollectionSubmissionItem,
  HtxCollectionItem,
  SellerSelectableProduct,
} from '../../types/collection.types'
import {
  countActiveSubmissions,
  mapHtxProductsToSelectable,
} from '../../utils/sellerCollectionEligibility.util'

// Hook điều phối chọn, gửi đăng ký và rút sản phẩm của HTX trong 1 chiến dịch (API thật)
export function useSellerCollectionDetail(collectionId?: string) {
  const [collection, setCollection] = useState<HtxCollectionItem | null>(null)
  const [products, setProducts] = useState<SellerSelectableProduct[]>([])
  const [submissions, setSubmissions] = useState<CollectionSubmissionItem[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(() => Boolean(collectionId))
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!collectionId) return
    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      try {
        const [collections, productsRes, inventoryRes] = await Promise.all([
          getHtxCollections(),
          getHtxProducts({ page: 1, limit: 100 }),
          getHtxInventorySummary({ page: 1, limit: 100 }),
        ])
        if (cancelled) return

        const found = collections.find((c) => c.id === collectionId) ?? null
        setCollection(found)
        setSubmissions(found?.mySubmissions ?? [])
        setProducts(
          mapHtxProductsToSelectable(productsRes.items, inventoryRes.items),
        )
      } catch (err) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(err, 'Không thể tải chi tiết chiến dịch'),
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
  }, [collectionId])

  const activeCount = useMemo(
    () => countActiveSubmissions(submissions),
    [submissions],
  )

  const activeSubmittedIds = useMemo(
    () =>
      new Set(
        submissions
          .filter((s) => s.status === 'PENDING' || s.status === 'APPROVED')
          .map((s) => s.productId),
      ),
    [submissions],
  )

  const remainingSlots = collection
    ? Math.max(0, collection.maxProductsPerCoop - activeCount)
    : 0

  const toggleProduct = useCallback(
    (productId: string) => {
      setSelectedIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId)
        }
        if (prev.length >= remainingSlots) {
          toast.error(`Chỉ còn tối đa ${remainingSlots} suất đăng ký`)
          return prev
        }
        return [...prev, productId]
      })
    },
    [remainingSlots],
  )

  const submitSelected = useCallback(async () => {
    if (!collection || selectedIds.length === 0) return

    setIsSubmitting(true)
    try {
      const created = await submitHtxCollectionProducts(collection.id, {
        productIds: selectedIds,
      })
      setSubmissions((prev) => {
        const nextIds = new Set(created.map((e) => e.productId))
        const kept = prev.filter(
          (s) => s.status !== 'REJECTED' && !nextIds.has(s.productId),
        )
        return [...created, ...kept]
      })
      setSelectedIds([])
      toast.success(`Đã gửi đăng ký ${created.length} sản phẩm`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể gửi đăng ký sản phẩm'))
    } finally {
      setIsSubmitting(false)
    }
  }, [collection, selectedIds])

  const withdrawProduct = useCallback(
    async (productId: string) => {
      if (!collection) return
      try {
        const updated = await withdrawHtxCollectionProduct(
          collection.id,
          productId,
        )
        setSubmissions((prev) =>
          prev.map((item) => (item.productId === productId ? updated : item)),
        )
        toast.success('Đã rút sản phẩm khỏi chiến dịch')
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, 'Không thể rút sản phẩm khỏi chiến dịch'),
        )
      }
    },
    [collection],
  )

  return {
    collection,
    products,
    submissions,
    selectedIds,
    activeCount,
    activeSubmittedIds,
    remainingSlots,
    isLoading,
    isSubmitting,
    toggleProduct,
    submitSelected: () => void submitSelected(),
    withdrawProduct: (productId: string) => void withdrawProduct(productId),
  }
}
