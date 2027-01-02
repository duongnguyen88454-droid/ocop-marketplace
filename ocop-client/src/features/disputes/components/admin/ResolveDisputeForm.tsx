import { useState } from 'react'
import { Scale } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useResolveDisputeForm } from '../../hooks/admin/useResolveDisputeForm'
import type { DisputeItem, DisputeDecision, DisputeDetail } from '../../types/dispute.types'
import { DISPUTE_DECISION_META, formatDisputeVnd } from '../../utils/disputeMeta.util'

interface Props {
  item: DisputeDetail
  onResolved: (result: DisputeItem) => void
  onConflict: () => void
}
const descriptions: Record<DisputeDecision, string> = {
  RELEASE: 'Giải ngân số tiền HTX được nhận sau khi trừ phí.',
  REFUND: 'Hoàn toàn bộ tiền hàng và phí vận chuyển. Người mua giữ hàng.',
  PARTIAL_REFUND: 'Người mua giữ hàng. HTX được giải ngân phần còn lại.',
}
export function ResolveDisputeForm({ item, onResolved, onConflict }: Props) {
  const [open, setOpen] = useState(false)
  const max = item.financialSummary?.maxPartialRefundAmount ?? 0
  const form = useResolveDisputeForm(item.id, onResolved, onConflict, max)
  const amount = Number(form.amount)
  const valid =
    /^\d+$/.test(form.amount) && Number.isSafeInteger(amount) && amount > 0 && amount <= max
  const options = (Object.keys(descriptions) as DisputeDecision[]).map((key) => (
    <label
      key={key}
      className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 has-checked:border-primary has-checked:bg-primary/5"
    >
      <input
        className="mt-1 accent-primary"
        type="radio"
        name="decision"
        required
        checked={form.decision === key}
        onChange={() => {
          form.setDecision(key)
          form.setError('')
        }}
      />
      <span>
        <strong className="block text-sm">{DISPUTE_DECISION_META[key].label}</strong>
        <span className="text-xs text-muted-foreground">{descriptions[key]}</span>
      </span>
    </label>
  ))
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Scale />
        Phân xử khiếu nại
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!form.pending) setOpen(next)
        }}
      >
        <DialogContent
          showCloseButton={!form.pending}
          className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
        >
          <DialogHeader>
            <DialogTitle>Phân xử khiếu nại</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              Đơn {item.subOrder?.orderCode ?? item.subOrderId} · Quyết định có hiệu lực ngay khi
              xác nhận và không thể sửa lại.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void form.submit()
            }}
          >
            <fieldset disabled={form.pending} className="space-y-3">
              {options}
              <p className="text-sm font-medium">
                {form.decision === 'REFUND'
                  ? 'Số tiền chờ hoàn ' + formatDisputeVnd(item.financialSummary!.grossAmount)
                  : form.decision === 'RELEASE'
                    ? 'HTX nhận ' + formatDisputeVnd(max)
                    : null}
              </p>
              {form.decision === 'PARTIAL_REFUND' && (
                <div className="space-y-1">
                  <label htmlFor="refund-amount" className="text-sm font-medium">
                    Số tiền hoàn (VNĐ)
                  </label>
                  <Input
                    id="refund-amount"
                    required
                    inputMode="numeric"
                    value={form.amount}
                    onChange={(e) => form.setAmount(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Tối đa {formatDisputeVnd(max)}</p>
                  {valid && (
                    <p className="rounded-lg bg-muted p-2 text-sm">
                      Buyer được hoàn {formatDisputeVnd(amount)} · HTX nhận{' '}
                      {formatDisputeVnd(max - amount)}
                    </p>
                  )}
                  {form.amount && !valid && (
                    <p className="text-sm text-destructive">
                      Nhập số nguyên từ 1 đến {formatDisputeVnd(max)}.
                    </p>
                  )}
                </div>
              )}
              <label className="block text-sm font-medium" htmlFor="resolve-note">
                Lý do phân xử
              </label>
              <Textarea
                required
                id="resolve-note"
                maxLength={2000}
                value={form.note}
                onChange={(e) => form.setNote(e.target.value)}
                placeholder="Nêu căn cứ đưa ra quyết định…"
              />
              {form.error && (
                <p role="alert" className="text-sm text-destructive">
                  {form.error}
                </p>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Quay lại
                </Button>
                <Button
                  type="submit"
                  disabled={
                    !form.decision || form.pending || (form.decision === 'PARTIAL_REFUND' && !valid)
                  }
                >
                  {form.pending ? 'Đang xử lý…' : 'Xác nhận phân xử'}
                </Button>
              </DialogFooter>
            </fieldset>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
