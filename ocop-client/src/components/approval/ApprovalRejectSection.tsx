import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export interface ApprovalRejectSectionProps {
  inputId: string
  label: string
  placeholder: string
  isRejected: boolean
  existingRejectReason?: string | null
  isRejecting: boolean
  rejectReason: string
  onRejectReasonChange: (value: string) => void
}

// Khối hiển thị lý do đã từ chối (nếu REJECTED) hoặc ô nhập lý do từ chối bắt buộc dùng chung cho các luồng duyệt
export function ApprovalRejectSection({
  inputId,
  label,
  placeholder,
  isRejected,
  existingRejectReason,
  isRejecting,
  rejectReason,
  onRejectReasonChange,
}: ApprovalRejectSectionProps) {
  return (
    <>
      {isRejected && existingRejectReason && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
          <p className="text-xs font-medium text-destructive">Lý do từ chối</p>
          <p className="mt-1 text-foreground">{existingRejectReason}</p>
        </div>
      )}

      {isRejecting && (
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3">
          <Label htmlFor={inputId} className="text-sm font-medium">
            {label} <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id={inputId}
            value={rejectReason}
            onChange={(event) => onRejectReasonChange(event.target.value)}
            placeholder={placeholder}
            rows={3}
          />
        </div>
      )}
    </>
  )
}

