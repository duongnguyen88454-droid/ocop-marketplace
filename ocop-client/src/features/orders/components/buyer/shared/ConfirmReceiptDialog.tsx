import { useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getApiErrorMessage } from '@/utils/apiError'
import { confirmSubOrderReceipt } from '../../../api/ordersApi'
import type { SubOrder } from '../../../types/order.types'

interface ConfirmReceiptDialogProps {
  order: SubOrder
  onConfirmed: (updated: SubOrder) => void
}

export function ConfirmReceiptDialog({
  order,
  onConfirmed,
}: ConfirmReceiptDialogProps) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirm() {
    if (busy) return
    setBusy(true)
    try {
      const updated = await confirmSubOrderReceipt(order.id)
      setOpen(false)
      onConfirmed(updated)
      toast.success('Đã xác nhận nhận hàng')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể xác nhận nhận hàng'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        Đã nhận được hàng
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Xác nhận đã nhận đủ hàng?</DialogTitle>
            <DialogDescription>
              Bạn có 48h để kiểm tra đơn hàng và khiếu nại sau khi xác nhận bạn không thể khiếu nại đơn hàng này nữa.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Để sau
            </Button>
            <Button disabled={busy} onClick={() => void confirm()}>
              Xác nhận đã nhận hàng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
