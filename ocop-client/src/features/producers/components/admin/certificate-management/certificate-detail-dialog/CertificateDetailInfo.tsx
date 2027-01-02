import { StarIcon } from 'lucide-react'

import { formatDate, formatDateTime } from '@/utils'

import type { CertificateDetailInfoProps } from '../../../../types/producer.types'

// Hiển thị thông tin sản phẩm, HTX, số quyết định, hạng sao, hiệu lực và lịch sử duyệt (nếu có)
export function CertificateDetailInfo({ certificate }: CertificateDetailInfoProps) {
  return (
    <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
      <div>
        <p className="text-xs text-muted-foreground">Hợp tác xã</p>
        <p className="font-medium text-foreground">{certificate.cooperativeName}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Hạng sao OCOP</p>
        <p className="inline-flex items-center gap-1 font-medium text-foreground">
          <span>{certificate.starRating}/5</span>
          <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
        </p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Số quyết định</p>
        <p className="font-medium text-foreground">{certificate.decisionNumber}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Ngày cấp / Hết hạn</p>
        <p className="font-medium text-foreground">
          {formatDate(certificate.issueDate)} – {formatDate(certificate.expiryDate)}
        </p>
      </div>

      {certificate.reviewedByName && (
        <>
          <div>
            <p className="text-xs text-muted-foreground">Người duyệt</p>
            <p className="font-medium text-foreground">{certificate.reviewedByName}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Thời điểm xử lý</p>
            <p className="font-medium text-foreground">
              {certificate.reviewedAt ? formatDateTime(certificate.reviewedAt) : '—'}
            </p>
          </div>
        </>
      )}
    </div>
  )
}

