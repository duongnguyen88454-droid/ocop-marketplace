import { QrCodeIcon } from 'lucide-react'
import { Link } from 'react-router'

interface BatchTraceNotFoundProps {
  batchCode?: string
  message: string | null
}

// Giao diện thông báo khi mã lô hàng không tồn tại (404)
export function BatchTraceNotFound({
  batchCode,
  message,
}: BatchTraceNotFoundProps) {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="flex flex-col items-center rounded-xl bg-card p-8 text-center shadow-xs">
        <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <QrCodeIcon className="size-7" />
        </div>

        <h1 className="mt-4 text-lg font-bold text-foreground">
          Không tìm thấy lô hàng
        </h1>

        {batchCode && (
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Mã lô: {batchCode}
          </p>
        )}

        <p className="mt-2 text-sm text-muted-foreground">
          {message ?? 'Mã QR không hợp lệ hoặc lô hàng không tồn tại trên hệ thống.'}
        </p>

        <Link
          to="/products"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Khám phá sản phẩm OCOP
        </Link>
      </div>
    </div>
  )
}

