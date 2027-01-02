import { type FormEvent, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

import { formatMoney } from '../../../utils/walletFormat'

interface CancelPayoutBatchDialogProps {
  open: boolean
  statementCode: string
  totalAmount: number
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (note: string) => void
}

// Popup hủy lệnh chi trả chưa chuyển khoản và hoàn tiền về ví khả dụng HTX (PAYOUT_REVERSAL)
export function CancelPayoutBatchDialog({
  open,
  statementCode,
  totalAmount,
  isSubmitting,
  onClose,
  onSubmit,
}: CancelPayoutBatchDialogProps) {
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleClose = () => {
    if (isSubmitting) return
    setNote('')
    setError(null)
    onClose()
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!note.trim()) {
      setError('Vui lòng nhập lý do hủy lệnh chi trả.')
      return
    }
    setError(null)
    onSubmit(note)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Hủy lệnh chi trả {statementCode}</DialogTitle>
          <DialogDescription>
            Số tiền{' '}
            <strong className="text-foreground tabular-nums">
              {formatMoney(totalAmount)}
            </strong>{' '}
            sẽ được hoàn trả lại vào ví khả dụng của HTX qua bút toán đảo
            PAYOUT_REVERSAL.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="payout-cancel-note">Lý do hủy *</FieldLabel>
            <Textarea
              id="payout-cancel-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Sai thông tin chi nhánh ngân hàng..."
              rows={3}
              maxLength={1000}
              disabled={isSubmitting}
            />
          </Field>

          {error && <FieldError>{error}</FieldError>}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Đóng
            </Button>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting ? 'Đang hủy...' : 'Xác nhận hủy lệnh'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

