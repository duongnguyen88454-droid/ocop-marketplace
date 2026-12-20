import { useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  getHtxProductDetail,
  resubmitHtxProduct,
} from '../../../api/htxProductsApi'
import type {
  HtxProductDetail,
  ResubmitHtxProductPayload,
} from '../../../types/product.types'

// Hook quản lý popup sửa trọn gói và nộp lại sản phẩm (GET + PUT /htx/products/:productId/resubmit)
export function useResubmitProduct(onSuccess: () => void) {
  const [isResubmitOpen, setIsResubmitOpen] = useState(false)
  const [isResubmitLoading, setIsResubmitLoading] = useState(false)
  const [isResubmitting, setIsResubmitting] = useState(false)
  const [resubmitProduct, setResubmitProduct] =
    useState<HtxProductDetail | null>(null)

  // Mở popup ngay lập tức và tải toàn bộ dữ liệu sản phẩm + ảnh OCOP cũ để điền sẵn form
  const handleOpenResubmit = async (productId: string) => {
    setIsResubmitOpen(true)
    setIsResubmitLoading(true)
    setResubmitProduct(null)

    try {
      const detail = await getHtxProductDetail(productId)
      setResubmitProduct(detail)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải thông tin sản phẩm để nộp lại.'),
      )
      setIsResubmitOpen(false)
    } finally {
      setIsResubmitLoading(false)
    }
  }

  // Đóng popup nộp lại sản phẩm
  const handleCloseResubmit = () => {
    if (isResubmitting) return
    setIsResubmitOpen(false)
    setResubmitProduct(null)
  }

  // Gửi trọn bộ thông tin sản phẩm + bảng giá sỉ + chứng nhận OCOP mới chờ Admin duyệt lại
  const handleResubmitProduct = async (
    productId: string,
    payload: ResubmitHtxProductPayload,
  ) => {
    if (isResubmitting) return
    setIsResubmitting(true)

    try {
      await resubmitHtxProduct(productId, payload)
      toast.success('Đã nộp lại sản phẩm. Vui lòng chờ Admin xét duyệt.')
      setIsResubmitOpen(false)
      setResubmitProduct(null)
      onSuccess()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể nộp lại sản phẩm.'))
    } finally {
      setIsResubmitting(false)
    }
  }

  return {
    isResubmitOpen,
    isResubmitLoading,
    isResubmitting,
    resubmitProduct,
    handleOpenResubmit,
    handleCloseResubmit,
    handleResubmitProduct,
  }
}

