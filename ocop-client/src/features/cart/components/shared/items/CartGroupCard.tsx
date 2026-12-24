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

// Khối nhóm sản phẩm trong giỏ hàng thuộc cùng 1 Hợp tác xã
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
    <div className="overflow-hidden rounded-sm border border-border bg-card shadow-xs">
      <CartGroupHeader
        coopId={group.coopId}
        cooperativeName={group.cooperativeName}
        subtotal={group.subtotal}
        allSelected={allGroupSelected}
        disabled={availableItems.length === 0}
        onToggleGroup={onToggleGroup}
      />

      <ul className="list-none">{itemRows}</ul>
    </div>
  )
}
