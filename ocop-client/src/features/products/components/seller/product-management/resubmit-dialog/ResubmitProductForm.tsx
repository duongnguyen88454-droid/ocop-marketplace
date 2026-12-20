import { useResubmitProductForm } from '../../../../hooks/seller'
import type {
  HtxProductDetail,
  ResubmitHtxProductPayload,
} from '../../../../types/product.types'
import { ProductCertificateFields, ProductFormLayout } from '../form-fields'

interface ResubmitProductFormProps {
  product: HtxProductDetail
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (
    productId: string,
    payload: ResubmitHtxProductPayload,
  ) => Promise<void>
}

// Nội dung form sửa trọn gói sản phẩm & nộp lại chứng nhận OCOP (PUT /htx/products/:productId/resubmit)
export function ResubmitProductForm({
  product,
  isSubmitting,
  onClose,
  onSubmit,
}: ResubmitProductFormProps) {
  const form = useResubmitProductForm(product, onSubmit)
  const cert = product.latestCertificate

  const topNotice =
    cert?.status === 'REJECTED' && cert.rejectReason ? (
      <p className='text-destructive'>
        <strong>Lý do từ chối trước đó:</strong> {cert.rejectReason}
      </p>
    ) : cert?.status === 'EXPIRED' ? (
      <p className='text-destructive'>
        Chứng nhận OCOP trước đó đã hết hạn. Vui lòng cập nhật chứng nhận mới
        còn hiệu lực để mở bán lại sản phẩm.
      </p>
    ) : null

  return (
    <ProductFormLayout
      idPrefix="resubmit-prod"
      title="Chỉnh sửa & nộp lại sản phẩm"
      description="Cập nhật lại các thông tin cần thiết và gửi lại để Admin xét duyệt."
      topNotice={topNotice}
      form={form}
      isSubmitting={isSubmitting}
      submitLabel="Nộp lại để duyệt"
      submittingLabel="Đang nộp lại..."
      onClose={onClose}
      certificateSection={
        <ProductCertificateFields
          idPrefix="resubmit-cert"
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
