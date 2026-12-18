import { FileImageIcon } from 'lucide-react'

import type { CertificateImagePreviewProps } from '../../../../types/producer.types'

// Hiển thị ảnh giấy chứng nhận OCOP Base64 (hoặc khung trống nếu không có ảnh)
export function CertificateImagePreview({
  productName,
  certFileUrl,
}: CertificateImagePreviewProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-foreground">Giấy chứng nhận OCOP</p>
      {certFileUrl ? (
        <div className="overflow-hidden rounded-lg border border-border bg-muted/30">
          <img
            src={certFileUrl}
            alt={`Giấy chứng nhận OCOP ${productName}`}
            className="max-h-72 w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex h-36 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 text-muted-foreground">
          <FileImageIcon className="size-6" />
          <p className="text-xs">Không có ảnh giấy chứng nhận OCOP</p>
        </div>
      )}
    </div>
  )
}

