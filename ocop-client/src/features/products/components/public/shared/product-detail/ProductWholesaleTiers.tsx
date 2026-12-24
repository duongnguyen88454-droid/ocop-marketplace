import { cn } from '@/lib/utils'

import type { WholesaleTierItem } from '../../../../types/publicProduct.types'

interface ProductWholesaleTiersProps {
  tiers: WholesaleTierItem[]
  activeMinQuantity: number
  onSelectQuantity: (minQuantity: number) => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Bảng giá bán sỉ bậc thang (highlight bậc đang áp dụng, bấm vào từng bậc để chọn nhanh số lượng)
export function ProductWholesaleTiers({
  tiers,
  activeMinQuantity,
  onSelectQuantity,
}: ProductWholesaleTiersProps) {
  const tierCards = tiers.map((tier, index) => {
    const nextTier = tiers[index + 1]
    const rangeLabel = nextTier
      ? `${tier.minQuantity} – ${nextTier.minQuantity - 1} SP`
      : `Từ ${tier.minQuantity} SP`
    const isActive = tier.minQuantity === activeMinQuantity

    return (
      <button
        key={tier.minQuantity}
        type="button"
        onClick={() => onSelectQuantity(tier.minQuantity)}
        className={cn(
          'flex cursor-pointer flex-col items-start rounded-sm border-[0.5px] p-2.5 text-left transition-all',
          isActive
            ? 'border-primary bg-primary-light/70'
            : 'border-border bg-card hover:border-primary/40',
        )}
      >
        <span className="text-xs font-medium text-muted-foreground">
          {rangeLabel}
        </span>
        <span
          className={cn(
            'mt-1 text-sm font-bold tabular-nums',
            isActive ? 'text-primary' : 'text-foreground',
          )}
        >
          {formatPriceVnd(tier.unitPrice)}
        </span>
      </button>
    )
  })

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Bảng giá bán sỉ bậc thang
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">{tierCards}</div>
    </div>
  )
}

