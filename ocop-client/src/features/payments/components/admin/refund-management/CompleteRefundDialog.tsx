import type { FormEvent } from 'react'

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

import type { RefundItem } from '../../../types/refund.types'
import { formatVnd, REFUND_REASON_LABELS } from '../../../utils/refundMeta.util'

interface CompleteRefundDialogProps {
  refund: RefundItem | null
  refundRef: string
  adminNote: string
  error: string | null
  isSubmitting: boolean
  onRefundRefChange: (value: string) => void
  onAdminNoteChange: (value: string) => void
  onClose: () => void
  onSubmit: () => void
}

// Popup xác nhận đã chuyển khoản hoàn tiền thủ công cho Buyer kèm mã giao dịch
export function CompleteRefundDialog({
  refund,
  refundRef,
  adminNote,
  error,
  isSubmitting,
  onRefundRefChange,
  onAdminNoteChange,
  onClose,
  onSubmit,
}: CompleteRefundDialogProps) {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <Dialog open={Boolean(refund)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Xác nhận hoàn tiền cho người mua</DialogTitle>
          <DialogDescription>
            Nhập mã giao dịch / ủy nhiệm chi sau khi đã hoàn tiền thực tế qua
            ngân hàng hoặc cổng thanh toán.
          </DialogDescription>
        </DialogHeader>

        {refund && (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="space-y-1 rounded-xl bg-muted/60 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Đơn hàng</span>
                <span className="font-semibold">
                  {refund.orderCode ?? refund.orderId.slice(0, 8)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Lý do</span>
                <span className="text-right font-medium">
                  {REFUND_REASON_LABELS[refund.reasonType]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Số tiền hoàn</span>
                <span className="text-base font-bold text-primary tabular-nums">
                  {formatVnd(refund.amount)}
                </span>
              </div>
            </div>

            <Field data-invalid={Boolean(error && !refundRef.trim())}>
              <FieldLabel htmlFor="refund-ref">
                Mã giao dịch hoàn tiền *
              </FieldLabel>
              <Input
                id="refund-ref"
                value={refundRef}
                onChange={(e) => onRefundRefChange(e.target.value)}
                placeholder="VD: RF-20270101-8842"
                maxLength={120}
                disabled={isSubmitting}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="refund-admin-note">
                Ghi chú đối soát (tùy chọn)
              </FieldLabel>
              <Textarea
                id="refund-admin-note"
                value={adminNote}
                onChange={(e) => onAdminNoteChange(e.target.value)}
                placeholder="Ghi nhận kênh hoàn tiền hoặc lưu ý..."
                rows={3}
                maxLength={2000}
                disabled={isSubmitting}
              />
            </Field>

            {error && <FieldError>{error}</FieldError>}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang lưu...' : 'Xác nhận đã hoàn tiền'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

