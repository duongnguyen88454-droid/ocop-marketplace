import { useRef } from 'react'
import { CopyIcon, DownloadIcon, ExternalLinkIcon } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import type { ProductBatch } from '../../../types/batch.types'
import { buildBatchTraceUrl, formatVnDate } from '../../../utils/batchStatus'

interface BatchQrDialogProps {
  batch: ProductBatch | null
  productName: string
  onClose: () => void
}

// Dialog hiển thị, sao chép link và tải ảnh PNG mã QR truy xuất nguồn gốc lô hàng
export function BatchQrDialog({
  batch,
  productName,
  onClose,
}: BatchQrDialogProps) {
  const qrWrapperRef = useRef<HTMLDivElement>(null)
  const traceUrl = batch ? buildBatchTraceUrl(batch.batchCode) : ''

  const handleCopyLink = async () => {
    if (!traceUrl) return
    try {
      await navigator.clipboard.writeText(traceUrl)
      toast.success('Đã sao chép đường dẫn truy xuất QR')
    } catch {
      toast.error('Không thể sao chép đường dẫn')
    }
  }

  const handleDownloadPng = () => {
    if (!batch) return
    const canvas = qrWrapperRef.current?.querySelector('canvas')
    if (!canvas) return
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `QR-${batch.batchCode}.png`
    link.click()
  }

  return (
    <Dialog open={Boolean(batch)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Mã QR truy xuất lô hàng</DialogTitle>
          <DialogDescription className="truncate">
            {productName}
          </DialogDescription>
        </DialogHeader>

        {batch && (
          <div className="flex flex-col items-center gap-3 py-2">
            <div
              ref={qrWrapperRef}
              className="rounded-xl border border-border bg-white p-4 shadow-xs"
            >
              <QRCodeCanvas value={traceUrl} size={184} level="M" />
            </div>

            <div className="w-full space-y-1 rounded-lg bg-muted/50 px-3 py-2 text-center text-xs">
              <p className="font-semibold text-foreground">{batch.batchCode}</p>
              <p className="text-muted-foreground">
                NSX: {formatVnDate(batch.originDate)} · HSD:{' '}
                {formatVnDate(batch.expiryDate)}
              </p>
            </div>
          </div>
        )}

        <DialogFooter className="flex-wrap gap-2 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="gap-1.5"
          >
            <CopyIcon className="size-3.5" />
            <span>Copy link</span>
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadPng}
              className="gap-1.5"
            >
              <DownloadIcon className="size-3.5" />
              <span>Tải PNG</span>
            </Button>

            <a
              href={traceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ExternalLinkIcon className="size-3.5" />
              <span>Mở trang</span>
            </a>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

