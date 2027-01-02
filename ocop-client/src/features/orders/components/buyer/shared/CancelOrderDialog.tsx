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
import type { OrderPaymentStatus, SubOrder } from '@/features/orders/types/order.types'

interface CancelOrderDialogProps {
  target: { orderId: string; subOrder: SubOrder } | null
  paymentStatus?: OrderPaymentStatus
  onClose: () => void
  onConfirm: (orderId: string, subOrderId: string, reason: string) => Promise<void> | void
}

// Hộp thoại xác nhận hủy đơn con đang ở trạng thái PENDING
export function CancelOrderDialog({
  target,
  paymentStatus,
  onClose,
  onConfirm,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const handleClose = () => {
    if (busy) return
    setReason('')
    onClose()
  }

  const handleConfirm = async () => {
    if (!target || busy) return
    setBusy(true)
    try {
      await onConfirm(target.orderId, target.subOrder.id, reason)
      setReason('')
      onClose()
    } catch {
      // Lỗi đã được hiển thị qua toast ở hook; giữ hộp thoại mở để Buyer thao tác lại
    } finally {
      setBusy(false)
    }
  }

  const isPaidOrder =
    paymentStatus === 'PAID' || paymentStatus === 'PARTIALLY_REFUNDED'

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

        {isPaidOrder && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Đơn hàng đã thanh toán — sau khi hủy, hệ thống sẽ hoàn tồn kho và tạo phiếu hoàn tiền để Admin đối soát hoàn trả cho bạn.
          </p>
        )}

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
            disabled={busy}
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
            disabled={busy}
            onClick={handleClose}
            className="cursor-pointer rounded-lg"
          >
            Đóng
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={() => void handleConfirm()}
            className="cursor-pointer rounded-lg"
          >
            {busy ? 'Đang hủy đơn...' : 'Xác nhận hủy đơn'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

