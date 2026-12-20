import type {
  HtxProductDetail,
  ResubmitHtxProductPayload,
} from '../../../../types/product.types'
import { ProductDialogShell } from '../form-fields'
import { ResubmitProductForm } from './ResubmitProductForm'

interface ResubmitProductDialogProps {
  open: boolean
  isLoading: boolean
  isSubmitting: boolean
  product: HtxProductDetail | null
  onClose: () => void
  onSubmit: (
    productId: string,
    payload: ResubmitHtxProductPayload,
  ) => Promise<void>
}

// Popup sửa trọn gói sản phẩm & nộp lại chứng nhận OCOP (PUT /htx/products/:productId/resubmit)
export function ResubmitProductDialog({
  open,
  isLoading,
  isSubmitting,
  product,
  onClose,
  onSubmit,
}: ResubmitProductDialogProps) {
  return (
    <ProductDialogShell
      open={open}
      isLoading={isLoading || !product}
      loadingTitle="Đang tải thông tin sản phẩm..."
      isSubmitting={isSubmitting}
      onClose={onClose}
    >
      {product && (
        <ResubmitProductForm
          key={product.id}
          product={product}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </ProductDialogShell>
  )
}
