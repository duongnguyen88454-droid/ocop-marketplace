import { useCreateProductForm } from '../../../../hooks/seller'
import type { CreateHtxProductPayload } from '../../../../types/product.types'
import { ProductCertificateFields, ProductFormLayout } from '../form-fields'

interface CreateProductFormProps {
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (payload: CreateHtxProductPayload) => Promise<void>
}

// Nội dung form đăng sản phẩm OCOP mới
export function CreateProductForm({
  isSubmitting,
  onClose,
  onSubmit,
}: CreateProductFormProps) {
  const form = useCreateProductForm(onSubmit)

  return (
    <ProductFormLayout
      idPrefix="create-prod"
      title="Đăng sản phẩm OCOP mới"
      description="Sản phẩm mới sẽ ở trạng thái chờ duyệt và tự động mở bán sau khi Admin phê duyệt."
      form={form}
      isSubmitting={isSubmitting}
      submitLabel="Đăng sản phẩm"
      submittingLabel="Đang gửi..."
      onClose={onClose}
      certificateSection={
        <ProductCertificateFields
          idPrefix="create-cert"
          starRating={form.starRating}
          decisionNumber={form.decisionNumber}
          issueDate={form.issueDate}
          expiryDate={form.expiryDate}
          certFileUrl={form.certFileUrl}
          disabled={isSubmitting}
          onStarRatingChange={form.setStarRating}
          onDecisionNumberChange={form.setDecisionNumber}
          onIssueDateChange={form.setIssueDate}
          onExpiryDateChange={form.setExpiryDate}
          onCertFileUrlChange={form.setCertFileUrl}
        />
      }
    />
  )
}
