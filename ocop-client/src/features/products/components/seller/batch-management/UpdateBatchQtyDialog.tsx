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

import type { ProductBatch } from '../../../types/batch.types'

interface UpdateBatchQtyDialogProps {
  batch: ProductBatch | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (batchId: string, remainingQty: number) => Promise<void>
}

// Dialog điều chỉnh tồn kho còn lại của 1 lô hàng (PATCH /htx/batches/:batchId)
export function UpdateBatchQtyDialog({
  batch,
  isSubmitting,
  onClose,
  onSubmit,
}: UpdateBatchQtyDialogProps) {
  const [draftQty, setDraftQty] = useState<string | null>(null)
  const remainingQty = draftQty ?? (batch ? String(batch.remainingQty) : '')

  const handleClose = () => {
    setDraftQty(null)
    onClose()
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!batch) return

    const parsed = Number(remainingQty)
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > batch.initialQty) {
      toast.error(`Tồn kho mới phải là số nguyên từ 0 đến ${batch.initialQty}`)
      return
    }

    try {
      await onSubmit(batch.id, parsed)
      setDraftQty(null)
      onClose()
    } catch {
      // Lỗi API đã được hiển thị toast từ hook
    }
  }

  return (
    <Dialog open={Boolean(batch)} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Điều chỉnh tồn kho lô hàng</DialogTitle>
          <DialogDescription>
            Mã lô: <strong className="text-foreground">{batch?.batchCode}</strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="batch-remaining-qty">
              Số lượng tồn kho còn lại (tối đa {batch?.initialQty ?? 0} SP)
            </Label>
            <Input
              id="batch-remaining-qty"
              type="number"
              min={0}
              max={batch?.initialQty}
              step={1}
              value={remainingQty}
              onChange={(e) => setDraftQty(e.target.value)}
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Đang lưu...' : 'Lưu tồn kho'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

