import { Badge } from '@/components/ui/badge'

import { useEditProductForm } from '../../../../hooks/seller'
import type {
  HtxProductDetail,
  UpdateHtxProductPayload,
} from '../../../../types/product.types'
import { PRODUCT_CERT_STATUS_MAP } from '../../../../utils/productStatus'
import { ProductCertificateReadOnly, ProductFormLayout } from '../form-fields'

interface ProductDetailEditFormProps {
  product: HtxProductDetail
  isSubmitting: boolean
  onClose: () => void
  onSave: (
    productId: string,
    payload: UpdateHtxProductPayload,
  ) => Promise<void>
}

// Nội dung form xem chi tiết và chỉnh sửa sản phẩm OCOP
export function ProductDetailEditForm({
  product,
  isSubmitting,
  onClose,
  onSave,
}: ProductDetailEditFormProps) {
  const form = useEditProductForm(product, onSave)
  const isPending = product.latestCertificate?.status === 'PENDING'
  const certMeta = product.latestCertificate
    ? PRODUCT_CERT_STATUS_MAP[product.latestCertificate.status]
    : null

  const summaryDesc = `Đánh giá: ${product.ratingAvg.toFixed(1)}/5 - Đã bán: ${product.soldCount}${product.ocopStar ? `- OCOP ${product.ocopStar} sao` : ''
    }`

  return (
    <ProductFormLayout
      idPrefix="edit-prod"
      title="Chi tiết & sửa sản phẩm"
      titleBadge={
        certMeta && <Badge variant={certMeta.variant}>{certMeta.label}</Badge>
      }
      description={summaryDesc}
      form={form}
      certificateRequired={false}
      isSubmitting={isSubmitting}
      submitDisabled={isPending}
      cancelLabel="Đóng"
      submitLabel="Lưu thay đổi"
      submittingLabel="Đang lưu..."
      onClose={onClose}
      certificateSection={
        <ProductCertificateReadOnly certificate={product.latestCertificate} />
      }
    />
  )
}
