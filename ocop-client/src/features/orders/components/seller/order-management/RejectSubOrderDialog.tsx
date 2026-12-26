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
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import type { SubOrder } from '../../../types/order.types'

interface RejectSubOrderDialogProps {
  order: SubOrder | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (subOrderId: string, reason: string) => Promise<void>
}

// Dialog nhập lý do từ chối đơn con (POST /htx/sub-orders/:id/reject — tự hoàn kho FEFO)
export function RejectSubOrderDialog({
  order,
  isSubmitting,
  onClose,
  onSubmit,
}: RejectSubOrderDialogProps) {
  const [reason, setReason] = useState('')

  const handleClose = () => {
    setReason('')
    onClose()
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!order) return

    const trimmed = reason.trim()
    if (trimmed.length < 5) {
      toast.error('Vui lòng nhập lý do từ chối tối thiểu 5 ký tự')
      return
    }

    try {
      await onSubmit(order.id, trimmed)
      setReason('')
      onClose()
    } catch {
      // Lỗi API đã hiển thị toast từ hook
    }
  }

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Từ chối đơn hàng {order?.orderCode}</DialogTitle>
          <DialogDescription>
            Khi từ chối, toàn bộ số lượng sản phẩm đã giữ từ lô FEFO sẽ được hệ
            thống tự động hoàn về kho.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reject-order-reason">Lý do từ chối</Label>
            <Textarea
              id="reject-order-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Sản phẩm tươi sống vừa hết hàng đạt chuẩn giao xa..."
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleClose}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Đang xử lý...' : 'Xác nhận từ chối'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

