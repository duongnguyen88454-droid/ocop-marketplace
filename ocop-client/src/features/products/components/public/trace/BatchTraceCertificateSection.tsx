import { AwardIcon, FileCheck2Icon } from 'lucide-react'

import type { BatchTraceCertificate } from '../../../types/batch.types'
import { formatVnDate } from '../../../utils/batchStatus'
import { BatchTraceCertificatePreview } from './BatchTraceCertificatePreview'

interface BatchTraceCertificateSectionProps {
  certificate: BatchTraceCertificate | null
}

// Khối thông tin quyết định công nhận và ảnh giấy chứng nhận OCOP của lô hàng
export function BatchTraceCertificateSection({
  certificate,
}: BatchTraceCertificateSectionProps) {
  return (
    <div className="space-y-3 border-t border-border/70 pt-5">
      <h3 className="inline-flex items-center gap-2 text-base font-semibold text-foreground">
        <FileCheck2Icon className="size-4 text-[#A6822A]" />
        <span>Chứng nhận OCOP</span>
      </h3>

      {certificate ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 rounded-lg bg-background/80 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Số quyết định</p>
              <p className="mt-0.5 font-mono text-foreground">
                {certificate.decisionNumber}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Phân hạng OCOP</p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-[#A6822A]">
                <AwardIcon className="size-4" />
                <span>OCOP {certificate.starRating} sao</span>
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Ngày cấp</p>
              <p className="mt-0.5 text-foreground">
                {formatVnDate(certificate.issueDate)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Hiệu lực đến</p>
              <p className="mt-0.5 text-foreground">
                {formatVnDate(certificate.expiryDate)}
              </p>
            </div>
          </div>

          {certificate.certFileUrl && (
            <BatchTraceCertificatePreview
              certFileUrl={certificate.certFileUrl}
              decisionNumber={certificate.decisionNumber}
            />
          )}
        </div>
      ) : (
        <p className="rounded-lg bg-background/80 p-4 text-sm text-muted-foreground">
          Chứng nhận OCOP của sản phẩm đang được cập nhật.
        </p>
      )}
    </div>
  )
}

