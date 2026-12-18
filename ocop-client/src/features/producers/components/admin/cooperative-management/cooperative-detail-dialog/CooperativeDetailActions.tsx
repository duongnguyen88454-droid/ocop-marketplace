import { CheckIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'

import type { CooperativeDetailActionsProps } from '../../../../types/producer.types'

// Footer chứa các nút thao tác duyệt/từ chối hồ sơ (chuyển giữa chế độ mặc định và xác nhận từ chối)
export function CooperativeDetailActions({
  isRejecting,
  canConfirmReject,
  onStartReject,
  onCancelReject,
  onConfirmReject,
  onApprove,
}: CooperativeDetailActionsProps) {
  return (
    <DialogFooter className="gap-2">
      {isRejecting ? (
        <>
          <Button type="button" variant="outline" onClick={onCancelReject}>
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!canConfirmReject}
            onClick={onConfirmReject}
          >
            Xác nhận từ chối
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onStartReject}
            className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <XIcon className="size-4" />
            <span>Từ chối</span>
          </Button>
          <Button type="button" onClick={onApprove} className="gap-1.5">
            <CheckIcon className="size-4" />
            <span>Duyệt hồ sơ</span>
          </Button>
        </>
      )}
    </DialogFooter>
  )
}

