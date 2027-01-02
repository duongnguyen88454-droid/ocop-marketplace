import type {
  HtxProductDetail,
  UpdateHtxProductPayload,
} from '../../../../types/product.types'
import { ProductDialogShell } from '../form-fields'
import { ProductDetailEditForm } from './ProductDetailEditForm'

interface ProductDetailEditDialogProps {
  open: boolean
  isLoading: boolean
  isSubmitting: boolean
  product: HtxProductDetail | null
  onClose: () => void
  onSave: (
    productId: string,
    payload: UpdateHtxProductPayload,
  ) => Promise<void>
}

// Popup xem chi tiết và sửa thông tin / ảnh / bảng giá sỉ sản phẩm (GET + PATCH /htx/products/:productId)
export function ProductDetailEditDialog({
  open,
  isLoading,
  isSubmitting,
  product,
  onClose,
  onSave,
}: ProductDetailEditDialogProps) {
  return (
    <ProductDialogShell
      open={open}
      isLoading={isLoading || !product}
      loadingTitle="Đang tải chi tiết sản phẩm..."
      isSubmitting={isSubmitting}
      onClose={onClose}
    >
      {product && (
        <ProductDetailEditForm
          key={product.id}
          product={product}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </ProductDialogShell>
  )
}
