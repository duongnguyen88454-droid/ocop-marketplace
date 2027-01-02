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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getTodayDateStringVn } from '@/utils/validation'

import type { CreateBatchPayload } from '../../../types/batch.types'
import { validateCreateBatchForm } from '../../../utils/validateBatchForm'

interface CreateBatchDialogProps {
  open: boolean
  productName: string
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (payload: CreateBatchPayload) => Promise<void>
}

// Dialog nhập lô hàng mới (POST /htx/products/:productId/batches) kèm validate inline
export function CreateBatchDialog({
  open,
  productName,
  isSubmitting,
  onClose,
  onSubmit,
}: CreateBatchDialogProps) {
  const today = getTodayDateStringVn()
  const [originDate, setOriginDate] = useState(today)
  const [expiryDate, setExpiryDate] = useState('')
  const [quantity, setQuantity] = useState('100')
  const [error, setError] = useState<string | null>(null)

  const handleClose = () => {
    setError(null)
    onClose()
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const validationError = validateCreateBatchForm({
      originDate,
      expiryDate,
      quantity,
    })
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    try {
      await onSubmit({
        originDate,
        expiryDate,
        quantity: Number(quantity.trim()),
      })
      setOriginDate(getTodayDateStringVn())
      setExpiryDate('')
      setQuantity('100')
      onClose()
    } catch {
      // Lỗi API đã được hiển thị toast từ hook
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nhập lô hàng mới</DialogTitle>
          <DialogDescription className="truncate">
            Sản phẩm: {productName}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="batch-origin-date">Ngày sản xuất / thu hoạch</Label>
            <Input
              id="batch-origin-date"
              type="date"
              max={today}
              value={originDate}
              onChange={(e) => {
                setOriginDate(e.target.value)
                setError(null)
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="batch-expiry-date">Hạn sử dụng</Label>
            <Input
              id="batch-expiry-date"
              type="date"
              min={originDate > today ? originDate : today}
              value={expiryDate}
              onChange={(e) => {
                setExpiryDate(e.target.value)
                setError(null)
              }}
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
              onChange={(e) => {
                setQuantity(e.target.value)
                setError(null)
              }}
            />
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleClose}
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
