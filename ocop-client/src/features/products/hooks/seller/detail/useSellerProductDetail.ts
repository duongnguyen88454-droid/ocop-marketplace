import { useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import { getHtxProductDetail, updateHtxProduct } from '../../../api/htxProductsApi'
import type {
  HtxProductDetail,
  UpdateHtxProductPayload,
} from '../../../types/product.types'

// Hook quản lý popup xem chi tiết và chỉnh sửa sản phẩm (GET + PATCH /htx/products/:productId)
export function useSellerProductDetail(onSuccess: () => void) {
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [selectedProduct, setSelectedProduct] =
    useState<HtxProductDetail | null>(null)

  // Mở popup ngay tại 0ms kèm spinner, rồi tải chi tiết sản phẩm từ backend
  const handleOpenDetail = async (productId: string) => {
    setIsDetailOpen(true)
    setSelectedProduct(null)
    setIsDetailLoading(true)

    try {
      const detail = await getHtxProductDetail(productId)
      setSelectedProduct(detail)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải chi tiết sản phẩm.'),
      )
      setIsDetailOpen(false)
    } finally {
      setIsDetailLoading(false)
    }
  }

  // Đóng popup chi tiết/sửa sản phẩm (chặn đóng khi đang lưu)
  const handleCloseDetail = () => {
    if (isUpdating) return
    setIsDetailOpen(false)
    setSelectedProduct(null)
  }

  // Gửi cập nhật thông tin, ảnh và bảng giá sỉ của sản phẩm
  const handleUpdateProduct = async (
    productId: string,
    payload: UpdateHtxProductPayload,
  ) => {
    if (isUpdating) return
    setIsUpdating(true)

    try {
      await updateHtxProduct(productId, payload)
      toast.success('Đã cập nhật thông tin sản phẩm thành công.')
      setIsDetailOpen(false)
      setSelectedProduct(null)
      onSuccess()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật sản phẩm.'))
    } finally {
      setIsUpdating(false)
    }
  }

  return {
    isDetailOpen,
    isDetailLoading,
    isUpdating,
    selectedProduct,
    handleOpenDetail,
    handleCloseDetail,
    handleUpdateProduct,
  }
}

