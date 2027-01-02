import { useCallback, type Dispatch, type SetStateAction } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  deleteAdminCollection,
  updateAdminCollection,
} from '../../api/collectionsApi'
import type { AdminCollectionItem } from '../../types/collection.types'

// Hook gọi API thật cho các thao tác trạng thái Bộ sưu tập (Mở chiến dịch từ Nháp, Bật/Tắt, Xóa nháp)
export function useAdminCollectionMutations(
  setAllCollections: Dispatch<SetStateAction<AdminCollectionItem[]>>,
) {
  const publishDraft = useCallback(
    async (collection: AdminCollectionItem) => {
      try {
        const updated = await updateAdminCollection(collection.id, {
          isActive: true,
        })
        setAllCollections((prev) =>
          prev.map((item) => (item.id === collection.id ? updated : item)),
        )
        toast.success(`Đã mở chiến dịch "${collection.title}"`)
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Không thể mở chiến dịch'))
      }
    },
    [setAllCollections],
  )

  const toggleActive = useCallback(
    async (collection: AdminCollectionItem) => {
      const nextIsActive = !collection.isActive
      try {
        const updated = await updateAdminCollection(collection.id, {
          isActive: nextIsActive,
        })
        setAllCollections((prev) =>
          prev.map((item) => (item.id === collection.id ? updated : item)),
        )
        toast.success(
          nextIsActive
            ? `Đã bật lại chiến dịch "${collection.title}"`
            : `Đã tạm tắt chiến dịch "${collection.title}"`,
        )
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, 'Không thể cập nhật trạng thái chiến dịch'),
        )
      }
    },
    [setAllCollections],
  )

  const deleteDraft = useCallback(
    async (collection: AdminCollectionItem) => {
      try {
        await deleteAdminCollection(collection.id)
        setAllCollections((prev) =>
          prev.filter((item) => item.id !== collection.id),
        )
        toast.success(`Đã xóa bản nháp "${collection.title}"`)
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Không thể xóa bản nháp'))
      }
    },
    [setAllCollections],
  )

  return { publishDraft, toggleActive, deleteDraft }
}
