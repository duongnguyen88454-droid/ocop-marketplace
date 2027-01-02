import { Building2Icon, MapPinIcon } from 'lucide-react'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { BatchTraceDetail } from '../../../types/batch.types'
import { BatchTraceCertificateSection } from './BatchTraceCertificateSection'

interface BatchTraceOriginCardProps {
  trace: BatchTraceDetail
}

// Thẻ thông tin Hợp tác xã sản xuất và chứng nhận OCOP của lô hàng
export function BatchTraceOriginCard({ trace }: BatchTraceOriginCardProps) {
  return (
    <section className="space-y-5 rounded-xl bg-card p-5 shadow-xs">
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-foreground">
          Đơn vị sản xuất &amp; Vùng nguyên liệu
        </h3>

        <div className="space-y-2.5 rounded-lg bg-background/80 p-4 text-sm">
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

      <BatchTraceCertificateSection certificate={trace.certificate} />
    </section>
  )
}
