/**
 * Helper dùng chung để tính đơn giá sỉ bậc thang (`wholesale_tiers`) theo số lượng đặt.
 * Dùng cho cả Giỏ hàng (Cụm 2) và Báo giá / Chốt đơn FEFO (Cụm 3).
 *
 * Quy tắc:
 * - Bậc 1 (minQuantity nhỏ nhất) là MOQ của sản phẩm.
 * - Với số lượng `quantity`, chọn bậc có `minQuantity <= quantity` lớn nhất.
 * - Nếu `quantity < MOQ` (trường hợp hiển thị cảnh báo trong giỏ), lấy tạm đơn giá của bậc đầu tiên để tính hiển thị.
 * - Mọi số tiền đều bọc `Math.round(...)` về số nguyên VNĐ.
 */
export interface WholesaleTierPriceInput {
  minQuantity: number;
  unitPrice: number;
}

export interface ResolvedWholesalePrice {
  moq: number;
  unitPrice: number;
  lineTotal: number;
}

export function resolveWholesalePricing(
  tiers: readonly WholesaleTierPriceInput[],
  quantity: number,
): ResolvedWholesalePrice {
  if (tiers.length === 0) {
    return { moq: 1, unitPrice: 0, lineTotal: 0 };
  }

  // Sắp xếp tăng dần theo ngưỡng số lượng tối thiểu để luôn xác định đúng MOQ và bậc giá
  const sorted = [...tiers].sort((a, b) => a.minQuantity - b.minQuantity);
  const moq = sorted[0].minQuantity;

  let activeTier = sorted[0];
  for (const tier of sorted) {
    if (quantity >= tier.minQuantity) {
      activeTier = tier;
    } else {
      break;
    }
  }

  const unitPrice = Math.round(Number(activeTier.unitPrice));
  const lineTotal = Math.round(unitPrice * quantity);

  return { moq, unitPrice, lineTotal };
}
