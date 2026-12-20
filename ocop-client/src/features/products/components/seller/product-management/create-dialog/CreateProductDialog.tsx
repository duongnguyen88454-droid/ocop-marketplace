import type { CreateHtxProductPayload } from '../../../../types/product.types'
import { ProductDialogShell } from '../form-fields'
import { CreateProductForm } from './CreateProductForm'

interface CreateProductDialogProps {
  open: boolean
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (payload: CreateHtxProductPayload) => Promise<void>
}

// Popup đăng sản phẩm OCOP mới (POST /htx/products)
export function CreateProductDialog({
  open,
  isSubmitting,
  onClose,
  onSubmit,
}: CreateProductDialogProps) {
  return (
    <ProductDialogShell
      open={open}
      isSubmitting={isSubmitting}
      onClose={onClose}
    >
      <CreateProductForm
        isSubmitting={isSubmitting}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </ProductDialogShell>
  )
}
