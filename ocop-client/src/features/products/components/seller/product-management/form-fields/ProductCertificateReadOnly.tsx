import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { HtxProductLatestCertificate } from '../../../../types/product.types'

interface ProductCertificateReadOnlyProps {
  certificate: HtxProductLatestCertificate | null
}

// Hiển thị thông tin và ảnh giấy chứng nhận OCOP hiện tại (chế độ chỉ xem trong popup chi tiết)
export function ProductCertificateReadOnly({
  certificate,
}: ProductCertificateReadOnlyProps) {
  if (!certificate) {
    return (
      <p className="text-sm text-muted-foreground">
        Sản phẩm hiện chưa có giấy chứng nhận OCOP.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="detail-cert-star">Hạng sao OCOP</Label>
          <Input
            id="detail-cert-star"
            value={`OCOP ${certificate.starRating} sao`}
            disabled
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="detail-cert-decision">Số quyết định</Label>
          <Input
            id="detail-cert-decision"
            value={certificate.decisionNumber}
            disabled
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="detail-cert-issue">Ngày cấp</Label>
          <Input
            id="detail-cert-issue"
            type="date"
            value={certificate.issueDate.slice(0, 10)}
            disabled
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="detail-cert-expiry">Ngày hết hạn</Label>
          <Input
            id="detail-cert-expiry"
            type="date"
            value={certificate.expiryDate.slice(0, 10)}
            disabled
          />
        </div>
      </div>

      {certificate.certFileUrl && (
        <div className="flex flex-col gap-1.5">
          <Label>Ảnh giấy chứng nhận OCOP</Label>
          <div className="overflow-hidden rounded-lg border border-border bg-muted/20 p-2">
            <img
              src={certificate.certFileUrl}
              alt={`Giấy chứng nhận OCOP ${certificate.decisionNumber}`}
              className="max-h-56 w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}

