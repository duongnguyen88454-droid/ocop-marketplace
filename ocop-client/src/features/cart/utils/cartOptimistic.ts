import type {
  CartItem,
  CartItemUnavailableReason,
  CartResponse,
} from '../types/cart.types'

/**
 * 1. TRA BẬC GIÁ SỈ LẠC QUAN (OPTIMISTIC UNIT PRICE)
 * Tìm đơn giá sỉ phù hợp nhất với số lượng mới `nextQty` dựa trên bảng `item.tiers` mà BE đã trả sẵn.
 * Lưu ý: Chỉ dùng để cập nhật UI tức thì (0ms) cho mượt, tiền thanh toán thật luôn do BE tính lại khi checkout.
 */
function resolveOptimisticUnitPrice(item: CartItem, nextQty: number): number {
  const tiers = item.tiers
  // Nếu sản phẩm không có bảng giá sỉ theo bậc thì giữ nguyên đơn giá hiện tại
  if (!tiers || tiers.length === 0) return item.unitPrice

  // Sao chép và sắp xếp các bậc giá tăng dần theo số lượng tối thiểu (minQuantity)
  const sorted = [...tiers].sort((a, b) => a.minQuantity - b.minQuantity)

  // Mặc định lấy bậc thấp nhất, sau đó duyệt để lấy bậc cao nhất mà `nextQty` đạt mốc
  let matchedPrice = sorted[0].unitPrice
  for (const tier of sorted) {
    if (nextQty >= tier.minQuantity) {
      matchedPrice = tier.unitPrice
    }
  }
  return Math.round(matchedPrice)
}

/**
 * 2. TÍNH LẠI TỔNG TIỀN & TỔNG SỐ DÒNG TOÀN GIỎ HÀNG
 * Duyệt lại toàn bộ các nhóm HTX sau khi thay đổi số lượng hoặc xóa sản phẩm để đồng bộ:
 * - `subtotal` của từng nhóm HTX (chỉ cộng những sản phẩm còn hợp lệ `isAvailable`)
 * - `totalItems` (tổng số dòng sản phẩm hiện có trong giỏ)
 * - `estimatedSubtotal` (tổng tạm tính toàn giỏ hàng)
 */
function recalculateCartTotals(groups: CartResponse['groups']): CartResponse {
  let totalItems = 0
  let estimatedSubtotal = 0

  const nextGroups = groups.map((group) => {
    let subtotal = 0
    for (const item of group.items) {
      totalItems += 1
      // Chỉ cộng tiền vào tạm tính khi dòng sản phẩm đủ điều kiện mua
      if (item.isAvailable) {
        subtotal = Math.round(subtotal + item.lineTotal)
      }
    }
    estimatedSubtotal = Math.round(estimatedSubtotal + subtotal)
    return { ...group, subtotal }
  })

  return {
    groups: nextGroups,
    totalItems,
    estimatedSubtotal,
  }
}

/**
 * 3. CẬP NHẬT LẠC QUAN (0ms) KHI THAY ĐỔI SỐ LƯỢNG 1 SẢN PHẨM
 * - Tạo bản sao immutable (không mutate state cũ) để React re-render ngay lập tức.
 * - Tính lại đơn giá theo bậc sỉ mới (`unitPrice`) và thành tiền (`lineTotal`).
 * - Kiểm tra lại trạng thái hợp lệ (MOQ, tồn kho) trong lúc chờ API đồng bộ ngầm.
 */
export function applyOptimisticQuantity(
  cart: CartResponse,
  itemId: string,
  nextQty: number,
): CartResponse {
  const nextGroups = cart.groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      // Bỏ qua các dòng sản phẩm không phải dòng đang chỉnh sửa
      if (item.itemId !== itemId) return item

      // Tính đơn giá sỉ mới và thành tiền của dòng này
      const unitPrice = resolveOptimisticUnitPrice(item, nextQty)
      const lineTotal = Math.round(unitPrice * nextQty)

      // Giữ nguyên lỗi ngưng hoạt động của sản phẩm/HTX nếu đang có;
      // chỉ tính lại 2 lỗi phụ thuộc số lượng là BELOW_MOQ (dưới tối thiểu) và OUT_OF_STOCK (vượt tồn kho)
      let unavailableReason: CartItemUnavailableReason | null =
        item.unavailableReason === 'PRODUCT_UNAVAILABLE' ||
        item.unavailableReason === 'COOPERATIVE_SUSPENDED'
          ? item.unavailableReason
          : null

      if (!unavailableReason) {
        if (nextQty < item.moq) unavailableReason = 'BELOW_MOQ'
        else if (item.availableStock < nextQty) unavailableReason = 'OUT_OF_STOCK'
      }

      return {
        ...item,
        quantity: nextQty,
        unitPrice,
        lineTotal,
        unavailableReason,
        isAvailable: unavailableReason === null,
      }
    }),
  }))

  // Tính lại tổng tiền từng nhóm HTX và tổng toàn giỏ
  return recalculateCartTotals(nextGroups)
}

/**
 * 4. XÓA LẠC QUAN (0ms) 1 DÒNG SẢN PHẨM KHỎI GIỎ HÀNG
 * - Lọc bỏ sản phẩm có `itemId` khỏi nhóm HTX tương ứng.
 * - Tự động xóa luôn card nhóm HTX nếu sau khi xóa sản phẩm đó, nhóm không còn sản phẩm nào (`length === 0`).
 * - Tính lại tổng số dòng và tổng tiền giỏ hàng.
 */
export function applyOptimisticRemove(
  cart: CartResponse,
  itemId: string,
): CartResponse {
  const nextGroups = cart.groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.itemId !== itemId),
    }))
    .filter((group) => group.items.length > 0)

  return recalculateCartTotals(nextGroups)
}

