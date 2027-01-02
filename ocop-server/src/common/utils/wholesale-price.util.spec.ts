import { resolveWholesalePricing } from './wholesale-price.util.js';

/**
 * Unit test cho helper tính giá sỉ bậc thang `resolveWholesalePricing`.
 * Dùng chung cho Giỏ hàng (Cụm 2) và Báo giá / Chốt đơn FEFO (Cụm 3).
 */
describe('resolveWholesalePricing', () => {
  const tiers = [
    { minQuantity: 50, unitPrice: 85000 },
    { minQuantity: 10, unitPrice: 100000.4 },
    { minQuantity: 100, unitPrice: 75000 },
  ];

  it('tự sắp xếp bậc thang và chọn đúng đơn giá theo số lượng', () => {
    expect(resolveWholesalePricing(tiers, 10)).toEqual({
      moq: 10,
      unitPrice: 100000,
      lineTotal: 1000000,
    });
    expect(resolveWholesalePricing(tiers, 49)).toEqual({
      moq: 10,
      unitPrice: 100000,
      lineTotal: 4900000,
    });
    expect(resolveWholesalePricing(tiers, 50)).toEqual({
      moq: 10,
      unitPrice: 85000,
      lineTotal: 4250000,
    });
    expect(resolveWholesalePricing(tiers, 120)).toEqual({
      moq: 10,
      unitPrice: 75000,
      lineTotal: 9000000,
    });
  });

  it('khi số lượng dưới MOQ vẫn trả về đơn giá bậc 1 để hiển thị cảnh báo trong giỏ', () => {
    expect(resolveWholesalePricing(tiers, 5)).toEqual({
      moq: 10,
      unitPrice: 100000,
      lineTotal: 500000,
    });
  });
});
