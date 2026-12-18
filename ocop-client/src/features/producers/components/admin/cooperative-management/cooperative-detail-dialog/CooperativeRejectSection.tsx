import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import type { CooperativeRejectSectionProps } from '../../../../types/producer.types'

// Hiển thị lý do đã từ chối (nếu REJECTED) hoặc ô nhập lý do từ chối bắt buộc (khi admin bấm Từ chối)
export function CooperativeRejectSection({
  isRejected,
  existingRejectReason,
  isRejecting,
  rejectReason,
  onRejectReasonChange,
}: CooperativeRejectSectionProps) {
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
          <Label htmlFor="coop-reject-reason" className="text-sm font-medium">
            Lý do từ chối hồ sơ <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="coop-reject-reason"
            value={rejectReason}
            onChange={(event) => onRejectReasonChange(event.target.value)}
            placeholder="Nhập lý do từ chối (ví dụ: Ảnh giấy phép bị mờ, thiếu thông tin...)"
            rows={3}
          />
        </div>
      )}
    </>
  )
}

