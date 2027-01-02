import { useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface BatchTraceCertificatePreviewProps {
  certFileUrl: string
  decisionNumber: string
}

// Khung xem trước ảnh giấy chứng nhận OCOP kèm hộp thoại phóng to và link mở ảnh gốc
export function BatchTraceCertificatePreview({
  certFileUrl,
  decisionNumber,
}: BatchTraceCertificatePreviewProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">
          Ảnh giấy chứng nhận OCOP
        </p>
        <a
          href={certFileUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-medium text-primary hover:underline"
        >
          Mở ảnh gốc
        </a>
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-border bg-background/70 transition-colors hover:border-primary/50"
      >
        <img
          src={certFileUrl}
          alt={`Giấy chứng nhận OCOP ${decisionNumber}`}
          loading="lazy"
          decoding="async"
          className="mx-auto max-h-80 w-full object-contain p-2"
        />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Giấy chứng nhận OCOP · {decisionNumber}</DialogTitle>
          </DialogHeader>
          <img
            src={certFileUrl}
            alt={`Giấy chứng nhận OCOP ${decisionNumber}`}
            className="mx-auto max-h-[75dvh] w-full rounded-md object-contain"
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

