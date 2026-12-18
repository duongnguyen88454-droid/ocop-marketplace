import { FileImageIcon } from 'lucide-react'

import type { CooperativeLicensePreviewProps } from '../../../../types/producer.types'

// Hiển thị ảnh giấy phép kinh doanh Base64 của HTX (hoặc khung trống nếu chưa có ảnh)
export function CooperativeLicensePreview({
  cooperativeName,
  businessLicenseUrl,
}: CooperativeLicensePreviewProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-foreground">Giấy phép kinh doanh</p>
      {businessLicenseUrl ? (
        <div className="overflow-hidden rounded-lg border border-border bg-muted/30">
          <img
            src={businessLicenseUrl}
            alt={`Giấy phép kinh doanh ${cooperativeName}`}
            className="max-h-72 w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex h-36 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 text-muted-foreground">
          <FileImageIcon className="size-6" />
          <p className="text-xs">Không có ảnh giấy phép kinh doanh</p>
        </div>
      )}
    </div>
  )
}

