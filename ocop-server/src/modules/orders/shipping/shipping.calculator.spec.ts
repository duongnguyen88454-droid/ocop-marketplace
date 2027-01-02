import { ShippingMethod } from '../../../common/enums/index.js';
import {
  HaversineDistanceProvider,
  type IDistanceProvider,
} from './distance.provider.js';
import { SHIPPING_CONFIG } from './shipping.config.js';
import { ShippingCalculator } from './shipping.calculator.js';

/**
 * Unit test cho module `shipping/` (Haversine * 1.3 và biểu phí mô phỏng thuần B2B).
 * Đối chiếu đầy đủ toàn bộ bộ số benchmark đã chốt ở Tuần 1.
 */
describe('Shipping Module (HaversineDistanceProvider & ShippingCalculator)', () => {
  const realProvider = new HaversineDistanceProvider();
  const realCalculator = new ShippingCalculator(realProvider);

  const mockAtDistance = (distanceKm: number): ShippingCalculator => {
    const fixedProvider: IDistanceProvider = {
      calculateDistance: () => ({
        distanceKm,
        distanceSource: 'HAVERSINE_ESTIMATED',
        isFallback: false,
      }),
    };
    return new ShippingCalculator(fixedProvider);
  };

  it('tính đúng khoảng cách Haversine * 1.3 từ Đà Lạt -> Q.1 TP.HCM (300.5 km) và phí tuyến xe lạnh 42 kg = 94,000đ', async () => {
    const result = await realCalculator.calculateForSubOrder({
      origin: { lat: 11.9404, lng: 108.4583 }, // Đà Lạt
      destination: { lat: 10.7769, lng: 106.7009 }, // Q.1 TP.HCM
      subTotal: 7_200_000,
      items: [
        { isPerishable: true, weightKg: 1, quantity: 30 }, // 30 kg hàng tươi
        { isPerishable: false, weightKg: 1, quantity: 12 }, // 12 kg hàng khô đi kèm
      ],
    });

    expect(result).toEqual({
      shippingMethod: ShippingMethod.CONSOLIDATED_ROUTE,
      distanceKm: 300.5,
      totalWeightKg: 42,
      shippingFee: 94_000,
      estimatedDays: 2,
      isHighShippingRatio: false,
      distanceSource: 'HAVERSINE_ESTIMATED',
      feeSource: 'ESTIMATED_SIMULATION',
      isFallback: false,
      shippingNote: SHIPPING_CONFIG.simulatedShippingNote,
    });
  });

  it('hàng tươi nội vùng 35 km, 30 kg -> LOCAL_EXPRESS = 100,000đ (1 ngày)', async () => {
    const res = await mockAtDistance(35).calculateForSubOrder({
      origin: { lat: 10.8, lng: 106.7 },
      destination: { lat: 10.7, lng: 106.6 },
      subTotal: 3_000_000,
      items: [{ isPerishable: true, weightKg: 3, quantity: 10 }],
    });

    expect(res.shippingMethod).toBe(ShippingMethod.LOCAL_EXPRESS);
    expect(res.shippingFee).toBe(100_000);
    expect(res.estimatedDays).toBe(1);
    expect(res.isHighShippingRatio).toBe(false);
  });

  it('mốc biên 80 km với 50 kg hàng tươi: <= 80 km chọn LOCAL_EXPRESS (210,000đ), vượt 80 km chuyển CONSOLIDATED_ROUTE (110,000đ)', async () => {
    const atBoundary = await mockAtDistance(80).calculateForSubOrder({
      origin: { lat: 10.8, lng: 106.7 },
      destination: { lat: 10.7, lng: 106.6 },
      subTotal: 5_000_000,
      items: [{ isPerishable: true, weightKg: 5, quantity: 10 }],
    });
    expect(atBoundary.shippingMethod).toBe(ShippingMethod.LOCAL_EXPRESS);
    expect(atBoundary.shippingFee).toBe(210_000);

    const overBoundary = await mockAtDistance(80.1).calculateForSubOrder({
      origin: { lat: 10.8, lng: 106.7 },
      destination: { lat: 10.7, lng: 106.6 },
      subTotal: 5_000_000,
      items: [{ isPerishable: true, weightKg: 5, quantity: 10 }],
    });
    expect(overBoundary.shippingMethod).toBe(ShippingMethod.CONSOLIDATED_ROUTE);
    expect(overBoundary.shippingFee).toBe(110_000);
  });

  it('hàng khô > 500 km dùng STANDARD_3PL (4 ngày): 50 kg = 135,000đ, 100 kg = 210,000đ, 150 kg = 285,000đ', async () => {
    const calc = mockAtDistance(650);

    const res50 = await calc.calculateForSubOrder({
      origin: { lat: 21.0, lng: 105.8 },
      destination: { lat: 10.7, lng: 106.7 },
      subTotal: 2_000_000,
      items: [{ isPerishable: false, weightKg: 1, quantity: 50 }],
    });
    expect(res50.shippingMethod).toBe(ShippingMethod.STANDARD_3PL);
    expect(res50.estimatedDays).toBe(4);
    expect(res50.shippingFee).toBe(135_000);

    const res100 = await calc.calculateForSubOrder({
      origin: { lat: 21.0, lng: 105.8 },
      destination: { lat: 10.7, lng: 106.7 },
      subTotal: 4_000_000,
      items: [{ isPerishable: false, weightKg: 1, quantity: 100 }],
    });
    expect(res100.shippingFee).toBe(210_000);

    const res150 = await calc.calculateForSubOrder({
      origin: { lat: 21.0, lng: 105.8 },
      destination: { lat: 10.7, lng: 106.7 },
      subTotal: 6_000_000,
      items: [{ isPerishable: false, weightKg: 1, quantity: 150 }],
    });
    expect(res150.shippingFee).toBe(285_000);
  });

  it('hàng khô <= 100 km, 100 kg -> STANDARD_3PL = 190,000đ (2 ngày)', async () => {
    const res = await mockAtDistance(95).calculateForSubOrder({
      origin: { lat: 10.8, lng: 106.7 },
      destination: { lat: 10.2, lng: 106.3 },
      subTotal: 5_000_000,
      items: [{ isPerishable: false, weightKg: 2, quantity: 50 }],
    });

    expect(res.shippingMethod).toBe(ShippingMethod.STANDARD_3PL);
    expect(res.estimatedDays).toBe(2);
    expect(res.shippingFee).toBe(190_000);
  });

  it('gắn cờ isHighShippingRatio = true khi phí ship > 20% tiền hàng và chặn tọa độ không hợp lệ', async () => {
    const highRatio = await mockAtDistance(600).calculateForSubOrder({
      origin: { lat: 21.0, lng: 105.8 },
      destination: { lat: 10.7, lng: 106.7 },
      subTotal: 400_000, // 20% = 80,000 < 135,000
      items: [{ isPerishable: false, weightKg: 1, quantity: 50 }],
    });
    expect(highRatio.isHighShippingRatio).toBe(true);

    expect(() =>
      realProvider.calculateDistance(
        { lat: Number.NaN, lng: 106.7 },
        { lat: 10.7, lng: 106.7 },
      ),
    ).toThrow();
  });
});
