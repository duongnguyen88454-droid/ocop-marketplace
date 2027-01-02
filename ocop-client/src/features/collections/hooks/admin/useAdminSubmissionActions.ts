import { useCallback, type Dispatch, type SetStateAction } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  reviewAdminCollectionProduct,
  saveAdminCollectionLayout,
} from '../../api/collectionsApi'
import {
  extractOrderedProductIds,
  pruneRemovedProductFromLayout,
} from '../../components/shared/page-builder/pageBuilderProductSync.util'
import type {
  AdminSubmissionProductItem,
  CollectionLayoutConfig,
} from '../../types/collection.types'
import type { CollectionPageBuilderData } from '../../types/collectionPageBuilder.types'
import { reindexApprovedSubmissions } from '../../utils/adminSubmissionState.util'

interface UseAdminSubmissionActionsParams {
  collectionId: string
  submissions: AdminSubmissionProductItem[]
  approvedProducts: AdminSubmissionProductItem[]
  isReadOnly: boolean
  setSubmissions: Dispatch<SetStateAction<AdminSubmissionProductItem[]>>
  setLayoutData: Dispatch<SetStateAction<CollectionPageBuilderData | null>>
  bumpLayoutRevision: () => void
}

// Hook gọi API thật cho duyệt, từ chối/gỡ sản phẩm và lưu bố cục Puck + đồng bộ sortOrder
export function useAdminSubmissionActions({
  collectionId,
  submissions,
  approvedProducts,
  isReadOnly,
  setSubmissions,
  setLayoutData,
  bumpLayoutRevision,
}: UseAdminSubmissionActionsParams) {
  const approveProduct = useCallback(
    async (productId: string) => {
      if (isReadOnly) return
      const target = submissions.find((item) => item.productId === productId)
      if (!target || target.status === 'WITHDRAWN') return

      const maxSortOrder = submissions.reduce(
        (max, item) =>
          item.status === 'APPROVED' ? Math.max(max, item.sortOrder) : max,
        -1,
      )

      try {
        const updated = await reviewAdminCollectionProduct(
          collectionId,
          productId,
          { action: 'APPROVE', sortOrder: maxSortOrder + 1 },
        )
        setSubmissions((prev) =>
          prev.map((item) =>
            item.productId === productId ? updated : item,
          ),
        )
        toast.success(`Đã duyệt "${target.productName}" vào bộ sưu tập.`)
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Không thể duyệt sản phẩm'))
      }
    },
    [collectionId, isReadOnly, setSubmissions, submissions],
  )

  const rejectProduct = useCallback(
    async (productId: string, reason: string): Promise<boolean> => {
      if (isReadOnly) return false
      const trimmed = reason.trim()
      if (!trimmed) {
        toast.error('Vui lòng nhập lý do từ chối.')
        return false
      }

      const target = submissions.find((item) => item.productId === productId)
      if (!target || target.status === 'WITHDRAWN') return false
      const wasApproved = target.status === 'APPROVED'

      try {
        const updated = await reviewAdminCollectionProduct(
          collectionId,
          productId,
          { action: 'REJECT', rejectReason: trimmed },
        )
        setSubmissions((prev) =>
          reindexApprovedSubmissions(
            prev.map((item) =>
              item.productId === productId ? updated : item,
            ),
          ),
        )

        if (wasApproved) {
          setLayoutData((prev) =>
            prev ? pruneRemovedProductFromLayout(prev, productId) : prev,
          )
          bumpLayoutRevision()
        }

        toast.success(
          wasApproved
            ? `Đã gỡ "${target.productName}" khỏi bộ sưu tập.`
            : `Đã từ chối "${target.productName}".`,
        )
        return true
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Không thể cập nhật trạng thái sản phẩm'))
        return false
      }
    },
    [
      bumpLayoutRevision,
      collectionId,
      isReadOnly,
      setLayoutData,
      setSubmissions,
      submissions,
    ],
  )

  const saveLayout = useCallback(
    async (nextData: CollectionPageBuilderData) => {
      if (isReadOnly) return
      const orderedIds = extractOrderedProductIds(nextData, approvedProducts)

      try {
        await saveAdminCollectionLayout(collectionId, {
          layoutConfig: nextData as unknown as CollectionLayoutConfig,
          productIds: orderedIds,
        })
        setLayoutData(nextData)
        setSubmissions((prev) => reindexApprovedSubmissions(prev, orderedIds))
        toast.success(
          `Đã lưu bố cục trang (${nextData.content.length} khối) & đồng bộ thứ tự ${orderedIds.length} sản phẩm.`,
        )
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Không thể lưu bố cục trang'))
      }
    },
    [approvedProducts, collectionId, isReadOnly, setLayoutData, setSubmissions],
  )

  return {
    approveProduct: (productId: string) => void approveProduct(productId),
    rejectProduct,
    saveLayout: (nextData: CollectionPageBuilderData) =>
      void saveLayout(nextData),
  }
}
