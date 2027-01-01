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
import type { SubOrder } from '@/features/orders/types/order.types'

interface CancelOrderDialogProps {
  target: { orderId: string; subOrder: SubOrder } | null
  onClose: () => void
  onConfirm: (orderId: string, subOrderId: string, reason: string) => void
}

// Hộp thoại xác nhận hủy đơn con đang ở trạng thái PENDING
export function CancelOrderDialog({
  target,
  onClose,
  onConfirm,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState('')

  const handleClose = () => {
    setReason('')
    onClose()
  }

  const handleConfirm = () => {
    if (!target) return
    onConfirm(target.orderId, target.subOrder.id, reason)
    setReason('')
    onClose()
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
          <DialogTitle>Xác nhận hủy đơn hàng</DialogTitle>
          <DialogDescription>
            Bạn đang hủy đơn con{' '}
            <strong className="text-foreground">{target?.subOrder.id}</strong>{' '}
            của{' '}
            <strong className="text-foreground">
              {target?.subOrder.cooperativeName}
            </strong>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label
            htmlFor="cancel-order-reason"
            className="text-xs font-medium text-muted-foreground"
          >
            Lý do hủy đơn (tùy chọn)
          </label>
          <Textarea
            id="cancel-order-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ví dụ: Thay đổi số lượng đặt sỉ, đổi địa chỉ giao hàng..."
            className="rounded-lg"
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="cursor-pointer rounded-lg"
          >
            Đóng
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            className="cursor-pointer rounded-lg"
          >
            Xác nhận hủy đơn
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

