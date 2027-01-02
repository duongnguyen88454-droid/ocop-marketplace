import { useCallback, useState, type Dispatch, type SetStateAction } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import { updateHtxProduct } from '../../api/htxProductsApi'
import type { HtxProductSummary } from '../../types/product.types'

// Hook xử lý optimistic UI bật/tắt mở bán sản phẩm HTX (rollback khi API lỗi)
export function useSellerProductToggle(
  setProducts: Dispatch<SetStateAction<HtxProductSummary[]>>,
) {
  const [togglingIds, setTogglingIds] = useState<string[]>([])

  const handleToggleActive = useCallback(
    async (target: HtxProductSummary) => {
      if (togglingIds.includes(target.id)) return

      const previousActive = target.isActive
      const nextActive = !previousActive

      setTogglingIds((prev) => [...prev, target.id])
      setProducts((prev) =>
        prev.map((item) =>
          item.id === target.id ? { ...item, isActive: nextActive } : item,
        ),
      )

      try {
        await updateHtxProduct(target.id, { isActive: nextActive })
        toast.success(
          nextActive
            ? `Đã mở bán sản phẩm "${target.name}".`
            : `Đã tạm ẩn sản phẩm "${target.name}".`,
        )
      } catch (error) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === target.id
              ? { ...item, isActive: previousActive }
              : item,
          ),
        )
        toast.error(
          getApiErrorMessage(
            error,
            'Không thể thay đổi trạng thái bán sản phẩm.',
          ),
        )
      } finally {
        setTogglingIds((prev) => prev.filter((id) => id !== target.id))
      }
    },
    [setProducts, togglingIds],
  )

  return { togglingIds, handleToggleActive }
}

