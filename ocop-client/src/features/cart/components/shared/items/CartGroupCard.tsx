import type { CartGroup } from '../../../types/cart.types'
import { CartGroupHeader } from './CartGroupHeader'
import { CartItemRow } from './CartItemRow'

interface CartGroupCardProps {
  group: CartGroup
  selectedIds: string[]
  onToggleGroup: (coopId: string) => void
  onToggleItem: (itemId: string) => void
  onUpdateQuantity: (itemId: string, nextQuantity: number) => void
  onRemoveItem: (itemId: string) => void
}

// Khối nhóm sản phẩm trong giỏ hàng thuộc cùng 1 Hợp tác xã (phẳng, ngăn cách bằng đường kẻ mảnh)
export function CartGroupCard({
  group,
  selectedIds,
  onToggleGroup,
  onToggleItem,
  onUpdateQuantity,
  onRemoveItem,
}: CartGroupCardProps) {
  const availableItems = group.items.filter((item) => item.isAvailable)
  const allGroupSelected =
    availableItems.length > 0 &&
    availableItems.every((item) => selectedIds.includes(item.itemId))

  const selectedGroupSubtotal = group.items
    .filter((item) => item.isAvailable && selectedIds.includes(item.itemId))
    .reduce((sum, item) => sum + item.lineTotal, 0)

  const itemRows = group.items.map((item) => (
    <CartItemRow
      key={item.itemId}
      item={item}
      isSelected={selectedIds.includes(item.itemId)}
      onToggle={onToggleItem}
      onUpdateQuantity={onUpdateQuantity}
      onRemove={onRemoveItem}
    />
  ))

  return (
    <section className="border-b border-border py-5 last:border-b-0">
      <CartGroupHeader
        coopId={group.coopId}
        cooperativeName={group.cooperativeName}
        allSelected={allGroupSelected}
        disabled={availableItems.length === 0}
        onToggleGroup={onToggleGroup}
      />

      <ul className="mt-4 list-none space-y-5">{itemRows}</ul>

      <div className="mt-4 flex items-baseline justify-end gap-3">
        <span className="text-xs text-muted-foreground">Tạm tính</span>
        <span className="text-base font-bold text-foreground tabular-nums">
          {selectedGroupSubtotal.toLocaleString('vi-VN')}đ
        </span>
      </div>
    </section>
  )
}
