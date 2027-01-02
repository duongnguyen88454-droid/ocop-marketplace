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

import type { ProductBatch } from '../../../types/batch.types'
import { MAX_BATCH_QUANTITY, validateUpdateBatchQtyForm } from '../../../utils/validateBatchForm'

interface UpdateBatchQtyDialogProps {
  batch: ProductBatch | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (batchId: string, remainingQty: number) => Promise<void>
}

// Dialog điều chỉnh tồn kho còn lại của 1 lô hàng (PATCH /htx/batches/:batchId) kèm validate inline
export function UpdateBatchQtyDialog({
  batch,
  isSubmitting,
  onClose,
  onSubmit,
}: UpdateBatchQtyDialogProps) {
  const [draftQty, setDraftQty] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const maxQty = batch?.hasTransactions ? batch.remainingQty : MAX_BATCH_QUANTITY
  const remainingQty = draftQty ?? (batch ? String(batch.remainingQty) : '')

  const handleClose = () => {
    setDraftQty(null)
    setError(null)
    onClose()
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!batch) return

    const validationError = validateUpdateBatchQtyForm(
      remainingQty,
      maxQty,
    )
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    try {
      await onSubmit(batch.id, Number(remainingQty.trim()))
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
            {batch?.hasTransactions && (
              <span className="block">Lô đã phát sinh giao dịch, chỉ được giảm tồn kho.</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="batch-remaining-qty">
              Số lượng tồn kho còn lại (tối đa {maxQty.toLocaleString('vi-VN')} SP)
            </Label>
            <Input
              id="batch-remaining-qty"
              type="number"
              min={0}
              max={maxQty}
              step={1}
              aria-invalid={Boolean(error)}
              value={remainingQty}
              onChange={(e) => {
                setDraftQty(e.target.value)
                setError(null)
              }}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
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
            <Button type="submit" disabled={isSubmitting || Number(remainingQty) === batch?.remainingQty}>
              {isSubmitting ? 'Đang lưu...' : 'Lưu tồn kho'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
