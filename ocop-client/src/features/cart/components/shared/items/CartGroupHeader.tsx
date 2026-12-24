import { Building2Icon } from 'lucide-react'
import { Link } from 'react-router'

interface CartGroupHeaderProps {
  coopId: string
  cooperativeName: string
  subtotal: number
  allSelected: boolean
  disabled: boolean
  onToggleGroup: (coopId: string) => void
}

// Thanh tiêu đề nhóm Hợp tác xã trong giỏ hàng (checkbox chọn cả HTX + tên HTX + tạm tính)
export function CartGroupHeader({
  coopId,
  cooperativeName,
  subtotal,
  allSelected,
  disabled,
  onToggleGroup,
}: CartGroupHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/40 px-4 py-3">
      <div className="flex items-center gap-2.5">
        <input
          type="checkbox"
          checked={allSelected}
          disabled={disabled}
          onChange={() => onToggleGroup(coopId)}
          aria-label={`Chọn tất cả sản phẩm của ${cooperativeName}`}
          className="size-4 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-40"
        />
        <Building2Icon className="size-4 text-primary" />
        <Link
          to={`/cooperatives/${coopId}`}
          className="text-sm font-semibold text-foreground transition-colors hover:text-primary"
        >
          {cooperativeName}
        </Link>
      </div>

      <span className="text-xs font-medium text-muted-foreground">
        Tạm tính HTX:{' '}
        <strong className="font-semibold text-foreground tabular-nums">
          {subtotal.toLocaleString('vi-VN')}đ
        </strong>
      </span>
    </div>
  )
}

