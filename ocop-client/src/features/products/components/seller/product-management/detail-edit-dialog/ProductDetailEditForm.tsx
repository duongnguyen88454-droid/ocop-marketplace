import { LockIcon } from 'lucide-react'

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
  const campaignLock = product.campaignLock ?? null
  const isCampaignLocked = Boolean(campaignLock)
  const certMeta = product.latestCertificate
    ? PRODUCT_CERT_STATUS_MAP[product.latestCertificate.status]
    : null

  const summaryDesc = `Đánh giá: ${product.ratingAvg.toFixed(1)}/5 - Đã bán: ${product.soldCount}${product.ocopStar ? `- OCOP ${product.ocopStar} sao` : ''
    }`

  const unlockDateText = campaignLock
    ? new Date(campaignLock.unlockAt).toLocaleDateString('vi-VN')
    : ''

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
      submitDisabled={isPending || isCampaignLocked}
      cancelLabel="Đóng"
      submitLabel="Lưu thay đổi"
      submittingLabel="Đang lưu..."
      onClose={onClose}
      certificateSection={
        <div className="space-y-3">
          {campaignLock && (
            <div className="flex items-start gap-2 rounded-xl bg-amber-500/12 px-3.5 py-2.5 text-xs text-amber-800">
              <LockIcon className="mt-0.5 size-4 shrink-0" />
              <p className="leading-relaxed">
                Sản phẩm{' '}
                {campaignLock.status === 'PENDING'
                  ? 'đang chờ duyệt tham gia'
                  : 'đang tham gia'}{' '}
                chiến dịch <strong>{campaignLock.collectionTitle}</strong>, tạm
                khóa chỉnh sửa đến hết ngày <strong>{unlockDateText}</strong>.
              </p>
            </div>
          )}
          <ProductCertificateReadOnly certificate={product.latestCertificate} />
        </div>
      }
    />
  )
}
