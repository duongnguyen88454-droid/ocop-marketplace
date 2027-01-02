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

// Bảng giá bán sỉ xếp dọc từng dòng toàn chiều rộng (highlight bậc đang áp dụng bằng nền xanh nhạt + viền xanh)
export function ProductWholesaleTiers({
  tiers,
  activeMinQuantity,
  onSelectQuantity,
}: ProductWholesaleTiersProps) {
  const tierRows = tiers.map((tier, index) => {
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
          'flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-sm transition-all',
          isActive
            ? 'border border-primary bg-primary-light/70'
            : 'border border-transparent bg-muted/70 hover:bg-muted',
        )}
      >
        <span className="font-medium text-foreground">{rangeLabel}</span>
        <span
          className={cn(
            'text-base font-bold tabular-nums',
            isActive ? 'text-primary' : 'text-foreground',
          )}
        >
          {formatPriceVnd(tier.unitPrice)}
        </span>
      </button>
    )
  })

  return (
    <div className="space-y-2.5">
      <p className="text-sm font-semibold text-foreground">Bảng giá bán sỉ</p>
      <div className="flex flex-col gap-2">{tierRows}</div>
    </div>
  )
}
