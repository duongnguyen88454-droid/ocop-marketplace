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

import type { GeneratePayoutBatchesResponse } from '../../../types/wallet.types'
import {
  getTodayPayoutDate,
  SKIPPED_PAYOUT_REASON_LABELS,
} from '../../../utils/adminPayout.util'
import { formatMoney } from '../../../utils/walletFormat'

interface GeneratePayoutDialogProps {
  open: boolean
  periodStart: string
  periodEnd: string
  note: string
  error: string | null
  isSubmitting: boolean
  result: GeneratePayoutBatchesResponse | null
  onPeriodStartChange: (value: string) => void
  onPeriodEndChange: (value: string) => void
  onNoteChange: (value: string) => void
  onClose: () => void
  onSubmit: () => void
}

// Popup Admin chốt kỳ đối soát tuần & xem kết quả HTX được lập lệnh / bị bỏ qua
export function GeneratePayoutDialog({
  open,
  periodStart,
  periodEnd,
  note,
  error,
  isSubmitting,
  result,
  onPeriodStartChange,
  onPeriodEndChange,
  onNoteChange,
  onClose,
  onSubmit,
}: GeneratePayoutDialogProps) {
  const today = getTodayPayoutDate()
  const maxPeriodStart = periodEnd && periodEnd < today ? periodEnd : today

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  const skippedRows = (result?.skipped ?? []).map((item) => (
    <li
      key={item.coopId}
      className="flex items-start justify-between gap-2 text-xs"
    >
      <span className="font-medium text-foreground">
        {item.cooperativeName}
      </span>
      <span className="text-right text-muted-foreground">
        {SKIPPED_PAYOUT_REASON_LABELS[item.reason]}
      </span>
    </li>
  ))

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Chốt kỳ đối soát &amp; lập lệnh chi trả</DialogTitle>
          <DialogDescription>
            Hệ thống sẽ gom số dư khả dụng (&gt; 0) của các HTX đủ điều kiện và
            trừ tạm sang bảng kê chờ chuyển khoản.
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="space-y-4">
            <div className="space-y-1.5 rounded-xl bg-muted/60 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Số bảng kê đã tạo</span>
                <span className="font-semibold tabular-nums">
                  {result.createdCount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Tổng tiền chi trả</span>
                <span className="text-base font-bold text-primary tabular-nums">
                  {formatMoney(result.totalPayoutAmount)}
                </span>
              </div>
            </div>

            {skippedRows.length > 0 && (
              <div className="space-y-2 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3">
                <p className="text-xs font-semibold text-amber-900">
                  HTX bị bỏ qua ({skippedRows.length})
                </p>
                <ul className="space-y-1.5">{skippedRows}</ul>
              </div>
            )}

            <DialogFooter>
              <Button type="button" onClick={onClose}>
                Đóng
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="payout-period-start">Từ ngày</FieldLabel>
                <Input
                  id="payout-period-start"
                  type="date"
                  value={periodStart}
                  max={maxPeriodStart}
                  onChange={(e) => onPeriodStartChange(e.target.value)}
                  disabled={isSubmitting}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="payout-period-end">Đến ngày</FieldLabel>
                <Input
                  id="payout-period-end"
                  type="date"
                  value={periodEnd}
                  min={periodStart || undefined}
                  max={today}
                  onChange={(e) => onPeriodEndChange(e.target.value)}
                  disabled={isSubmitting}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="payout-generate-note">
                Ghi chú kỳ đối soát (tùy chọn)
              </FieldLabel>
              <Textarea
                id="payout-generate-note"
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder="Vui lòng nhập ghi chú kỳ đối soát"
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
                onClick={onClose}
                disabled={isSubmitting}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang chốt kỳ...' : 'Lập lệnh chi trả'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

