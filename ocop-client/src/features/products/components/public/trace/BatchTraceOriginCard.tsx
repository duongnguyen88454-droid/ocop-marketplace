import {
  AwardIcon,
  Building2Icon,
  FileCheck2Icon,
  MapPinIcon,
} from 'lucide-react'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { BatchTraceDetail } from '../../../types/batch.types'
import { formatVnDate } from '../../../utils/batchStatus'

interface BatchTraceOriginCardProps {
  trace: BatchTraceDetail
}

// Thẻ thông tin Hợp tác xã sản xuất và giấy chứng nhận OCOP của lô hàng
export function BatchTraceOriginCard({ trace }: BatchTraceOriginCardProps) {
  const cert = trace.certificate

  return (
    <section className="space-y-5 rounded-xl bg-card p-5 shadow-xs">
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-foreground">
          Đơn vị sản xuất &amp; Vùng nguyên liệu
        </h3>

        <div className="space-y-2.5 rounded-xl bg-background/80 p-4 text-sm">
          <div className="flex items-start gap-2.5">
            <Building2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Hợp tác xã</p>
              <p className="font-medium text-foreground">
                {trace.cooperativeName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Địa chỉ xuất xứ</p>
              <p className="text-foreground">
                {trace.cooperativeAddress} (
                {getProvinceDisplayName(trace.provinceCode, false)})
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-border/70 pt-5">
        <h3 className="inline-flex items-center gap-2 text-base font-semibold text-foreground">
          <FileCheck2Icon className="size-4 text-[#A6822A]" />
          <span>Chứng nhận OCOP</span>
        </h3>

        {cert ? (
          <div className="grid grid-cols-1 gap-3 rounded-xl bg-background/80 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Số quyết định</p>
              <p className="mt-0.5 font-mono text-foreground">
                {cert.decisionNumber}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Phân hạng OCOP</p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-[#A6822A]">
                <AwardIcon className="size-4" />
                <span>OCOP {cert.starRating} sao</span>
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Ngày cấp</p>
              <p className="mt-0.5 text-foreground">
                {formatVnDate(cert.issueDate)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Hiệu lực đến</p>
              <p className="mt-0.5 text-foreground">
                {formatVnDate(cert.expiryDate)}
              </p>
            </div>
          </div>
        ) : (
          <p className="rounded-xl bg-background/80 p-4 text-sm text-muted-foreground">
            Chứng nhận OCOP của sản phẩm đang được cập nhật.
          </p>
        )}
      </div>
    </section>
  )
}

