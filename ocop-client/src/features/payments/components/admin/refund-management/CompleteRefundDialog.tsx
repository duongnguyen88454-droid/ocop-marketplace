import { useState, type FormEvent } from 'react'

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
import { formatDateTime } from '@/utils'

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

const LONG_REASON_THRESHOLD = 160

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
  const [expandedRefundId, setExpandedRefundId] = useState<string | null>(null)
  const isDetailExpanded = Boolean(refund && expandedRefundId === refund.id)
  const detailText = refund?.adminNote?.trim() ?? ''
  const isLongDetail = detailText.length > LONG_REASON_THRESHOLD

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <Dialog open={Boolean(refund)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Xác nhận hoàn tiền cho người mua</DialogTitle>
          <DialogDescription>
            Nhập mã giao dịch / ủy nhiệm chi sau khi đã hoàn tiền thực tế qua
            ngân hàng hoặc cổng thanh toán.
          </DialogDescription>
        </DialogHeader>

        {refund && (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Đơn hàng</span>
                <span className="font-semibold text-foreground">
                  {refund.orderCode ?? refund.orderId.slice(0, 8)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="shrink-0 text-muted-foreground">
                  Lý do hoàn tiền
                </span>
                <span className="min-w-0 text-right font-medium break-words text-foreground">
                  {REFUND_REASON_LABELS[refund.reasonType]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Ngày tạo phiếu</span>
                <span className="text-foreground tabular-nums">
                  {formatDateTime(refund.createdAt)}
                </span>
              </div>
              {detailText && (
                <div className="space-y-1.5 border-t border-border pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">
                      Lý do chi tiết
                    </p>
                    {isLongDetail && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRefundId(
                            isDetailExpanded ? null : refund.id,
                          )
                        }
                        className="cursor-pointer text-xs font-medium text-primary hover:underline"
                      >
                        {isDetailExpanded ? 'Thu gọn' : 'Xem thêm'}
                      </button>
                    )}
                  </div>
                  <div
                    className={
                      isDetailExpanded
                        ? 'max-h-44 overflow-y-auto rounded-md border border-border/70 bg-background px-2.5 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words text-foreground'
                        : 'line-clamp-3 rounded-md border border-border/70 bg-background px-2.5 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words text-foreground'
                    }
                  >
                    {detailText}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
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
                placeholder="Vui lòng nhập mã giao dịch hoàn tiền"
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

