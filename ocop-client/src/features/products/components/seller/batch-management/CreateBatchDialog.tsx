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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { CreateBatchPayload } from '../../../types/batch.types'

interface CreateBatchDialogProps {
  open: boolean
  productName: string
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (payload: CreateBatchPayload) => Promise<void>
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

// Dialog nhập lô hàng mới (POST /htx/products/:productId/batches)
export function CreateBatchDialog({
  open,
  productName,
  isSubmitting,
  onClose,
  onSubmit,
}: CreateBatchDialogProps) {
  const [originDate, setOriginDate] = useState(getTodayIso)
  const [expiryDate, setExpiryDate] = useState('')
  const [quantity, setQuantity] = useState('100')

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const parsedQty = Number(quantity)

    if (!originDate || !expiryDate) {
      toast.error('Vui lòng chọn đầy đủ ngày sản xuất và hạn sử dụng')
      return
    }
    if (expiryDate < originDate) {
      toast.error('Hạn sử dụng phải lớn hơn hoặc bằng ngày sản xuất')
      return
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      toast.error('Số lượng nhập phải là số nguyên lớn hơn 0')
      return
    }

    try {
      await onSubmit({ originDate, expiryDate, quantity: parsedQty })
      setOriginDate(getTodayIso())
      setExpiryDate('')
      setQuantity('100')
      onClose()
    } catch {
      // Lỗi API đã được hiển thị toast từ hook
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nhập lô hàng mới</DialogTitle>
          <DialogDescription className="truncate">
            Sản phẩm: {productName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="batch-origin-date">Ngày sản xuất / thu hoạch</Label>
            <Input
              id="batch-origin-date"
              type="date"
              value={originDate}
              onChange={(e) => setOriginDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="batch-expiry-date">Hạn sử dụng</Label>
            <Input
              id="batch-expiry-date"
              type="date"
              min={originDate || undefined}
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="batch-quantity">Số lượng nhập kho (SP)</Label>
            <Input
              id="batch-quantity"
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Đang nhập kho...' : 'Xác nhận nhập lô'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

