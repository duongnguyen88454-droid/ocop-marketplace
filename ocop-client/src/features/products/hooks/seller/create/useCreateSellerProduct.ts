import { useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import { createHtxProduct } from '../../../api/htxProductsApi'
import type { CreateHtxProductPayload } from '../../../types/product.types'

// Hook quản lý popup và gọi API đăng sản phẩm mới (POST /htx/products)
export function useCreateSellerProduct(onSuccess: () => void) {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  // Mở popup đăng sản phẩm mới
  const handleOpenCreate = () => {
    setIsCreateOpen(true)
  }

  // Đóng popup đăng sản phẩm (chặn đóng khi đang gửi request)
  const handleCloseCreate = () => {
    if (isCreating) return
    setIsCreateOpen(false)
  }

  // Gửi dữ liệu đăng sản phẩm mới lên backend
  const handleCreateProduct = async (payload: CreateHtxProductPayload) => {
    if (isCreating) return
    setIsCreating(true)

    try {
      await createHtxProduct(payload)
      toast.success(
        'Đã đăng sản phẩm mới. Vui lòng chờ Admin duyệt chứng nhận OCOP.',
      )
      setIsCreateOpen(false)
      onSuccess()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể đăng sản phẩm mới.'))
    } finally {
      setIsCreating(false)
    }
  }

  return {
    isCreateOpen,
    isCreating,
    handleOpenCreate,
    handleCloseCreate,
    handleCreateProduct,
  }
}

