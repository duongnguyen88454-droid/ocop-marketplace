import { AlertTriangleIcon, ShieldCheckIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

interface BatchTraceStatusBannerProps {
  batchCode: string
  isExpired: boolean
}

// Banner xác thực trạng thái lô hàng ở đầu trang truy xuất QR
export function BatchTraceStatusBanner({
  batchCode,
  isExpired,
}: BatchTraceStatusBannerProps) {
  return (
    <section
      className={
        isExpired
          ? 'rounded-xl border border-rose-200 bg-rose-50/90 p-5 shadow-xs'
          : 'rounded-xl border border-emerald-200 bg-emerald-50/90 p-5 shadow-xs'
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={
              isExpired
                ? 'flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700'
                : 'flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700'
            }
          >
            {isExpired ? (
              <AlertTriangleIcon className="size-5" />
            ) : (
              <ShieldCheckIcon className="size-5" />
            )}
          </div>

          <div className="space-y-1">
            <h1
              className={
                isExpired
                  ? 'text-base font-bold text-rose-900 sm:text-lg'
                  : 'text-base font-bold text-emerald-900 sm:text-lg'
              }
            >
              {isExpired
                ? 'Cảnh báo: Lô hàng đã quá hạn sử dụng'
                : 'Lô hàng chính hãng · Còn hạn sử dụng'}
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Dữ liệu truy xuất nguồn gốc được xác thực trực tiếp từ hệ thống
              sàn OCOP 3 Miền.
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className="border-border bg-white font-mono text-xs text-foreground"
        >
          {batchCode}
        </Badge>
      </div>
    </section>
  )
}

