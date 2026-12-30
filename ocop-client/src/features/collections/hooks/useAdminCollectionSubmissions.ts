import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  getAdminCollections,
  getAdminCollectionSubmissions,
  reviewAdminCollectionProduct,
} from '../api/collectionsApi'
import type {
  AdminCollectionItem,
  CollectionSubmissionItem,
  CollectionSubmissionStatus,
} from '../types/collection.types'

export type SubmissionTabFilter = 'ALL' | CollectionSubmissionStatus

// Hook quản lý trang Admin duyệt sản phẩm HTX nộp vào chiến dịch
export function useAdminCollectionSubmissions(collectionId?: string) {
  const [collection, setCollection] = useState<AdminCollectionItem | null>(null)
  const [submissions, setSubmissions] = useState<CollectionSubmissionItem[]>([])
  const [statusFilter, setStatusFilter] = useState<SubmissionTabFilter>('ALL')
  const [isLoading, setIsLoading] = useState(true)
  const [reviewingProductId, setReviewingProductId] = useState<string | null>(
    null,
  )

  const fetchData = useCallback(async () => {
    if (!collectionId) {
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    try {
      const [colRes, subRes] = await Promise.all([
        getAdminCollections({ page: 1, limit: 50 }),
        getAdminCollectionSubmissions(
          collectionId,
          statusFilter === 'ALL' ? undefined : statusFilter,
        ),
      ])
      setCollection(colRes.items.find((c) => c.id === collectionId) ?? null)
      setSubmissions(subRes)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải danh sách sản phẩm đăng ký'),
      )
      setSubmissions([])
    } finally {
      setIsLoading(false)
    }
  }, [collectionId, statusFilter])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const approveProduct = useCallback(
    async (productId: string, sortOrder: number) => {
      if (!collectionId) return
      setReviewingProductId(productId)
      try {
        await reviewAdminCollectionProduct(collectionId, productId, {
          action: 'APPROVE',
          sortOrder,
        })
        toast.success('Đã phê duyệt sản phẩm vào chiến dịch')
        await fetchData()
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể duyệt sản phẩm này'),
        )
      } finally {
        setReviewingProductId(null)
      }
    },
    [collectionId, fetchData],
  )

  const rejectProduct = useCallback(
    async (productId: string, rejectReason: string) => {
      if (!collectionId) return
      const trimmed = rejectReason.trim()
      if (!trimmed) {
        toast.error('Vui lòng nhập lý do từ chối sản phẩm')
        return
      }
      setReviewingProductId(productId)
      try {
        await reviewAdminCollectionProduct(collectionId, productId, {
          action: 'REJECT',
          rejectReason: trimmed,
        })
        toast.success('Đã từ chối sản phẩm và gửi phản hồi cho HTX')
        await fetchData()
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể từ chối sản phẩm này'),
        )
      } finally {
        setReviewingProductId(null)
      }
    },
    [collectionId, fetchData],
  )

  return {
    collection,
    submissions,
    statusFilter,
    isLoading,
    reviewingProductId,
    setStatusFilter,
    approveProduct,
    rejectProduct,
  }
}

