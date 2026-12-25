import { ChevronRightIcon, StoreIcon } from 'lucide-react'
import { Link } from 'react-router'

import { CartCircleCheckbox } from './CartCircleCheckbox'

interface CartGroupHeaderProps {
  coopId: string
  cooperativeName: string
  allSelected: boolean
  disabled: boolean
  onToggleGroup: (coopId: string) => void
}

// Dòng tiêu đề nhóm Hợp tác xã trong giỏ hàng (checkbox tròn + icon cửa hàng + tên HTX + mũi tên)
export function CartGroupHeader({
  coopId,
  cooperativeName,
  allSelected,
  disabled,
  onToggleGroup,
}: CartGroupHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <CartCircleCheckbox
        checked={allSelected}
        disabled={disabled}
        ariaLabel={`Chọn tất cả sản phẩm của ${cooperativeName}`}
        onChange={() => onToggleGroup(coopId)}
      />
      <Link
        to={`/cooperatives/${coopId}`}
        className="group inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
      >
        <StoreIcon className="size-4 shrink-0" />
        <span className="truncate">{cooperativeName}</span>
        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>
    </div>
  )
}
