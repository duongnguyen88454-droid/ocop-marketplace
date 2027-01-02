import { FileImageIcon } from 'lucide-react'

export interface ApprovalDocumentPreviewProps {
  title: string
  imageUrl: string | null
  alt: string
  emptyText: string
}

// Khối xem trước ảnh giấy tờ Base64 dùng chung (giấy phép kinh doanh, chứng nhận OCOP, bằng chứng khiếu nại...)
export function ApprovalDocumentPreview({
  title,
  imageUrl,
  alt,
  emptyText,
}: ApprovalDocumentPreviewProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {imageUrl ? (
        <div className="overflow-hidden rounded-lg border border-border bg-muted/30">
          <img
            src={imageUrl}
            alt={alt}
            className="max-h-72 w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex h-36 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 text-muted-foreground">
          <FileImageIcon className="size-6" />
          <p className="text-xs">{emptyText}</p>
        </div>
      )}
    </div>
  )
}