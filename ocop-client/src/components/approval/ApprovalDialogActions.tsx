import { CheckIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'

export interface ApprovalDialogActionsProps {
  approveLabel: string
  isRejecting: boolean
  isSubmitting: boolean
  canConfirmReject: boolean
  onStartReject: () => void
  onCancelReject: () => void
  onConfirmReject: () => void
  onApprove: () => void
}

// Footer nút Duyệt / Từ chối dùng chung cho các popup xét duyệt (kèm khóa nút và spinner chống bấm đúp)
export function ApprovalDialogActions({
  approveLabel,
  isRejecting,
  isSubmitting,
  canConfirmReject,
  onStartReject,
  onCancelReject,
  onConfirmReject,
  onApprove,
}: ApprovalDialogActionsProps) {
  return (
    <DialogFooter className="gap-2">
      {isRejecting ? (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancelReject}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!canConfirmReject || isSubmitting}
            onClick={onConfirmReject}
            className="gap-1.5"
          >
            {isSubmitting && <Spinner className="size-4" />}
            <span>{isSubmitting ? 'Đang xử lý...' : 'Xác nhận từ chối'}</span>
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onStartReject}
            className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <XIcon className="size-4" />
            <span>Từ chối</span>
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onApprove}
            className="gap-1.5"
          >
            {isSubmitting ? <Spinner className="size-4" /> : <CheckIcon className="size-4" />}
            <span>{isSubmitting ? 'Đang duyệt...' : approveLabel}</span>
          </Button>
        </>
      )}
    </DialogFooter>
  )
}

