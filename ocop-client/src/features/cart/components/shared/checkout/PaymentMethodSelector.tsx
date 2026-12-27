import { BanknoteIcon, LandmarkIcon, WalletIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { getProvinceDisplayName } from '@/constants/vietnamProvinces'
import { MOCK_PAYMENT_METHODS } from '@/mocks'

import type { CheckoutReceiverForm } from '../../../hooks/useCheckoutFlow'
import type { PaymentMethodId } from '../../../types/cart.types'

const PAYMENT_ICONS: Record<PaymentMethodId, typeof LandmarkIcon> = {
  BANK_TRANSFER_ESCROW: LandmarkIcon,
  COD: BanknoteIcon,
  E_WALLET: WalletIcon,
}

interface PaymentMethodSelectorProps {
  form: CheckoutReceiverForm
  selectedMethod: PaymentMethodId
  onChange: (method: PaymentMethodId) => void
}

// Khối chọn phương thức thanh toán kèm tóm tắt địa chỉ giao hàng
export function PaymentMethodSelector({
  form,
  selectedMethod,
  onChange,
}: PaymentMethodSelectorProps) {
  const methodCards = MOCK_PAYMENT_METHODS.map((option) => {
    const Icon = PAYMENT_ICONS[option.id]
    const isSelected = selectedMethod === option.id

    return (
      <button
        key={option.id}
        type="button"
        onClick={() => onChange(option.id)}
        className={cn(
          'flex w-full cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-left transition-all',
          isSelected
            ? 'border-primary bg-primary-light/50 ring-1 ring-primary/30'
            : 'border-border bg-background/60 hover:border-primary/40 hover:bg-muted/40',
        )}
      >
        <span
          className={cn(
            'mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl',
            isSelected
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground',
          )}
        >
          <Icon className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              {option.title}
            </span>
            {option.badge && (
              <span className="rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-semibold text-primary">
                {option.badge}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {option.description}
          </p>
        </div>
      </button>
    )
  })

  return (
    <div className="space-y-5 rounded-xl bg-card p-6 shadow-xs">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Chọn phương thức thanh toán
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Giao đến: {form.receiverName} ({form.receiverPhone}) —{' '}
          {form.shippingAddress}
          {form.provinceCode
            ? `, ${getProvinceDisplayName(form.provinceCode, false)}`
            : ''}
        </p>
      </div>

      <div className="space-y-3">{methodCards}</div>
    </div>
  )
}

