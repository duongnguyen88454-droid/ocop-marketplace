import { useCallback, type Dispatch, type SetStateAction } from 'react'
import toast from 'react-hot-toast'

import type { AdminCollectionItem } from '../types/collection.types'
import { resolveCollectionLifecycleStatus } from '../utils/adminCollectionList.util'

// Hook quản lý các thao tác thay đổi trạng thái Bộ sưu tập (Mở chiến dịch từ Nháp, Bật/Tắt, Xóa nháp)
export function useAdminCollectionMutations(
  setAllCollections: Dispatch<SetStateAction<AdminCollectionItem[]>>,
) {
  const publishDraft = useCallback(
    (collection: AdminCollectionItem) => {
      const nowIso = new Date().toISOString()
      setAllCollections((prev) =>
        prev.map((item) => {
          if (item.id !== collection.id) return item
          return {
            ...item,
            isActive: true,
            publishedAt: nowIso,
            computedStatus: resolveCollectionLifecycleStatus(
              item,
              true,
              nowIso,
            ),
          }
        }),
      )
      toast.success(`Đã mở chiến dịch "${collection.title}"`)
    },
    [setAllCollections],
  )

  const toggleActive = useCallback(
    (collection: AdminCollectionItem) => {
      const nextIsActive = !collection.isActive
      setAllCollections((prev) =>
        prev.map((item) => {
          if (item.id !== collection.id) return item
          const nextPublishedAt = item.publishedAt ?? new Date().toISOString()
          return {
            ...item,
            isActive: nextIsActive,
            publishedAt: nextPublishedAt,
            computedStatus: resolveCollectionLifecycleStatus(
              item,
              nextIsActive,
              nextPublishedAt,
            ),
          }
        }),
      )
      toast.success(
        nextIsActive
          ? `Đã bật lại chiến dịch "${collection.title}"`
          : `Đã tạm tắt chiến dịch "${collection.title}"`,
      )
    },
    [setAllCollections],
  )

  const deleteDraft = useCallback(
    (collection: AdminCollectionItem) => {
      setAllCollections((prev) =>
        prev.filter((item) => item.id !== collection.id),
      )
      toast.success(`Đã xóa bản nháp "${collection.title}"`)
    },
    [setAllCollections],
  )

  return { publishDraft, toggleActive, deleteDraft }
}

