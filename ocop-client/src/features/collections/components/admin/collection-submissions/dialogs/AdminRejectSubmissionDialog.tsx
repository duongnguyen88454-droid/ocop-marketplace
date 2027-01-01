import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'

interface AdminRejectSubmissionDialogProps {
  target: AdminSubmissionProductItem | null
  onClose: () => void
  onConfirm: (productId: string, reason: string) => Promise<boolean> | boolean
}

const QUICK_REASONS = [
  'Ảnh sản phẩm chưa đạt yêu cầu hiển thị',
  'Chưa phù hợp chủ đề dịp lễ của bộ sưu tập',
  'Tồn kho khả dụng chưa đáp ứng quy mô sự kiện',
  'Thông tin quy cách / mô tả cần bổ sung thêm',
]

// Hộp thoại bắt buộc nhập lý do khi Từ chối (PENDING) hoặc Gỡ sản phẩm đã duyệt (APPROVED)
export function AdminRejectSubmissionDialog({
  target,
  onClose,
  onConfirm,
}: AdminRejectSubmissionDialogProps) {
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleClose = () => {
    if (isSubmitting) return
    setReason('')
    onClose()
  }

  const isRemovingApproved = target?.status === 'APPROVED'
  const canSubmit = reason.trim().length > 0 && !isSubmitting

  const quickReasonChips = QUICK_REASONS.map((preset) => (
    <button
      key={preset}
      type="button"
      onClick={() => setReason(preset)}
      className="rounded-full bg-muted px-2.5 py-1 text-left text-xs text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
    >
      {preset}
    </button>
  ))

  const handleConfirm = async () => {
    if (!target || !canSubmit) return
    setIsSubmitting(true)
    try {
      const ok = await onConfirm(target.productId, reason)
      if (ok) {
        setReason('')
        onClose()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={Boolean(target)}
      onOpenChange={(open) => {
        if (!open) handleClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isRemovingApproved
              ? 'Gỡ sản phẩm khỏi bộ sưu tập'
              : 'Từ chối sản phẩm đăng ký'}
          </DialogTitle>
          <DialogDescription>
            {target
              ? `Sản phẩm "${target.productName}" của ${target.cooperativeName} sẽ được mở khóa chỉnh sửa sau khi xác nhận.`
              : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">{quickReasonChips}</div>
          <Textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Nhập lý do gửi về Hợp tác xã (bắt buộc)..."
          />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose}>
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!canSubmit}
            onClick={() => void handleConfirm()}
          >
            {isSubmitting
              ? 'Đang xử lý...'
              : isRemovingApproved
                ? 'Xác nhận gỡ'
                : 'Xác nhận từ chối'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
