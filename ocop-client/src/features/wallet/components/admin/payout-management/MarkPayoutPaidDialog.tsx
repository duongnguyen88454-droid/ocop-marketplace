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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { formatMoney } from '../../../utils/walletFormat'

interface MarkPayoutPaidDialogProps {
  open: boolean
  statementCode: string
  totalAmount: number
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (bankRef: string, note?: string) => void
}

// Popup xác nhận đã chuyển khoản ủy nhiệm chi (UNC) cho bảng kê tuần
export function MarkPayoutPaidDialog({
  open,
  statementCode,
  totalAmount,
  isSubmitting,
  onClose,
  onSubmit,
}: MarkPayoutPaidDialogProps) {
  const [bankRef, setBankRef] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleClose = () => {
    if (isSubmitting) return
    setBankRef('')
    setNote('')
    setError(null)
    onClose()
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!bankRef.trim()) {
      setError('Vui lòng nhập mã ủy nhiệm chi / giao dịch ngân hàng.')
      return
    }
    setError(null)
    onSubmit(bankRef, note)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Xác nhận đã chuyển tiền</DialogTitle>
          <DialogDescription>
            Bảng kê <strong>{statementCode}</strong> ·{' '}
            <strong className="text-primary tabular-nums">
              {formatMoney(totalAmount)}
            </strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="payout-bank-ref">
              Mã ủy nhiệm chi (bankRef) *
            </FieldLabel>
            <Input
              id="payout-bank-ref"
              value={bankRef}
              onChange={(e) => setBankRef(e.target.value)}
              placeholder="Vui lòng nhập mã ủy nhiệm chi"
              maxLength={120}
              disabled={isSubmitting}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="payout-paid-note">
              Ghi chú (tùy chọn)
            </FieldLabel>
            <Textarea
              id="payout-paid-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Đã đối chiếu chứng từ ngân hàng..."
              rows={2}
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
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Đang lưu...' : 'Xác nhận đã chuyển'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

