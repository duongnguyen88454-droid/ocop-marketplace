import { useState } from 'react'
import { MapPinIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { CheckoutReceiverForm } from '../../../types/cart.types'
import {
  MAX_CHECKOUT_NOTE_LENGTH,
  validateCheckoutReceiverForm,
} from '../../../utils/validateCheckoutForm'

interface CheckoutReceiverFormCardProps {
  shippingAddress: string
  form: CheckoutReceiverForm
  onFormChange: (next: CheckoutReceiverForm) => void
}

// Khối nhập thông tin người nhận & địa chỉ giao hàng ở bước Checkout kèm kiểm tra inline
export function CheckoutReceiverFormCard({
  shippingAddress,
  form,
  onFormChange,
}: CheckoutReceiverFormCardProps) {
  const [touched, setTouched] = useState<
    Partial<Record<keyof CheckoutReceiverForm, boolean>>
  >({})

  const errors = validateCheckoutReceiverForm(form, shippingAddress)

  const setField = (key: keyof CheckoutReceiverForm) => (value: string) => {
    setTouched((prev) => ({ ...prev, [key]: true }))
    onFormChange({ ...form, [key]: value })
  }

  const markTouched = (key: keyof CheckoutReceiverForm) => () =>
    setTouched((prev) => ({ ...prev, [key]: true }))

  return (
    <div className="space-y-5 rounded-xl bg-card p-6 shadow-xs">
      <h2 className="text-base font-semibold text-foreground">
        Thông tin nhận hàng
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Tên người nhận *
          </span>
          <input
            type="text"
            maxLength={120}
            value={form.receiverName}
            aria-invalid={Boolean(touched.receiverName && errors.receiverName)}
            onBlur={markTouched('receiverName')}
            onChange={(e) => setField('receiverName')(e.target.value)}
            placeholder="Họ tên người đại diện"
            className={cn(
              'h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground outline-none focus:ring-2',
              touched.receiverName && errors.receiverName
                ? 'border-destructive focus:border-destructive focus:ring-destructive/20'
                : 'border-input focus:border-primary focus:ring-primary/20',
            )}
          />
          {touched.receiverName && errors.receiverName && (
            <p className="text-xs text-destructive">{errors.receiverName}</p>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Số điện thoại nhận hàng *
          </span>
          <input
            type="tel"
            maxLength={16}
            value={form.receiverPhone}
            aria-invalid={Boolean(touched.receiverPhone && errors.receiverPhone)}
            onBlur={markTouched('receiverPhone')}
            onChange={(e) => setField('receiverPhone')(e.target.value)}
            placeholder="Nhập số điện thoại"
            className={cn(
              'h-10 w-full rounded-xl border bg-background px-3.5 text-sm text-foreground outline-none focus:ring-2',
              touched.receiverPhone && errors.receiverPhone
                ? 'border-destructive focus:border-destructive focus:ring-destructive/20'
                : 'border-input focus:border-primary focus:ring-primary/20',
            )}
          />
          {touched.receiverPhone && errors.receiverPhone && (
            <p className="text-xs text-destructive">{errors.receiverPhone}</p>
          )}
        </label>
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-background p-4">
        <MapPinIcon
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-primary"
        />
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            Địa chỉ giao hàng của doanh nghiệp
          </p>
          <p className="mt-1 text-sm leading-6 font-medium wrap-anywhere">
            {shippingAddress || 'Chưa có địa chỉ giao hàng'}
          </p>
          {errors.shippingAddress && (
            <p className="mt-1 text-xs text-destructive">
              {errors.shippingAddress}
            </p>
          )}
        </div>
      </div>

      <label className="block space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Ghi chú cho Hợp tác xã (tùy chọn)
          </span>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {form.note.length}/{MAX_CHECKOUT_NOTE_LENGTH}
          </span>
        </div>
        <textarea
          rows={3}
          maxLength={MAX_CHECKOUT_NOTE_LENGTH}
          value={form.note}
          aria-invalid={Boolean(errors.note)}
          onChange={(e) => setField('note')(e.target.value)}
          placeholder="Yêu cầu giờ giao hàng, xuất hóa đơn VAT..."
          className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {errors.note && (
          <p className="text-xs text-destructive">{errors.note}</p>
        )}
      </label>
    </div>
  )
}
