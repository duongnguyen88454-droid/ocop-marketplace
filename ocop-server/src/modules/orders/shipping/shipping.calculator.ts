import { Inject, Injectable, Optional } from '@nestjs/common';
import { ShippingMethod } from '../../../common/enums/index.js';
import {
  DISTANCE_PROVIDER,
  HaversineDistanceProvider,
  type IDistanceProvider,
} from './distance.provider.js';
import { SHIPPING_CONFIG } from './shipping.config.js';
import type {
  ShippingCalculationInput,
  ShippingCalculationResult,
} from './shipping.types.js';

/**
 * Rule Engine tính phương thức vận chuyển và cước phí mô phỏng cho 1 đơn hàng con (`SubOrder`).
 *
 * Quy tắc phân nhánh (ưu tiên bảo toàn hàng tươi):
 * 1. Nếu kiện hàng của HTX có ít nhất 1 sản phẩm `isPerishable = true`:
 *    - `d <= min(maxExpressKm)` (mặc định 80 km) -> `LOCAL_EXPRESS` (giao nhanh nội vùng, 1 ngày).
 *    - `d > 80 km` -> `CONSOLIDATED_ROUTE` (gom chuyến xe lạnh định kỳ liên tỉnh, 2 ngày).
 *    (Cộng chung khối lượng của cả hàng tươi và hàng khô trong cùng HTX.)
 * 2. Nếu toàn bộ là hàng khô (`isPerishable = false`):
 *    - Dùng `STANDARD_3PL` (vận tải ghép hàng nặng LTL/chành xe theo 3 vùng khoảng cách và bậc kg).
 * 3. Mọi cước phí đều bọc `Math.max(0, ...)` và `Math.round(...)` về số nguyên VNĐ.
 */
@Injectable()
export class ShippingCalculator {
  private readonly distanceProvider: IDistanceProvider;

  constructor(
    @Optional()
    @Inject(DISTANCE_PROVIDER)
    distanceProvider?: IDistanceProvider,
  ) {
    this.distanceProvider = distanceProvider ?? new HaversineDistanceProvider();
  }

  async calculateForSubOrder(
    input: ShippingCalculationInput,
  ): Promise<ShippingCalculationResult> {
    const { distanceKm, distanceSource, isFallback } =
      await this.distanceProvider.calculateDistance(
        input.origin,
        input.destination,
      );

    // Làm tròn tổng khối lượng về 3 chữ số thập phân để tránh sai số số thực IEEE-754
    const rawWeightKg = input.items.reduce(
      (sum, item) => sum + Number(item.weightKg) * item.quantity,
      0,
    );
    const totalWeightKg = Math.round(rawWeightKg * 1000) / 1000;

    const perishableItems = input.items.filter(
      (item) => item.isPerishable === true,
    );
    const hasPerishable = perishableItems.length > 0;

    let shippingMethod: ShippingMethod;
    let estimatedDays: number;
    let rawFee: number;

    if (hasPerishable) {
      const expressLimits = perishableItems
        .map((item) => item.maxExpressKm ?? SHIPPING_CONFIG.defaultMaxExpressKm);
      const maxExpressKm = Math.min(
        SHIPPING_CONFIG.defaultMaxExpressKm,
        ...expressLimits,
      );

      if (distanceKm <= maxExpressKm) {
        const cfg = SHIPPING_CONFIG.localExpress;
        shippingMethod = ShippingMethod.LOCAL_EXPRESS;
        estimatedDays = cfg.estimatedDays;
        rawFee =
          cfg.baseFee +
          Math.max(0, distanceKm - cfg.freeKm) * cfg.perExtraKm +
          Math.max(0, totalWeightKg - cfg.freeKg) * cfg.perExtraKg;
      } else {
        const cfg = SHIPPING_CONFIG.consolidatedRoute;
        shippingMethod = ShippingMethod.CONSOLIDATED_ROUTE;
        estimatedDays = cfg.estimatedDays;
        rawFee =
          cfg.baseFee + Math.max(0, totalWeightKg - cfg.freeKg) * cfg.perExtraKg;
      }
    } else {
      const cfg = SHIPPING_CONFIG.standard3pl;
      shippingMethod = ShippingMethod.STANDARD_3PL;

      let baseFee: number;
      if (distanceKm <= cfg.nearMaxKm) {
        baseFee = cfg.baseFeeNear;
        estimatedDays = cfg.estimatedDaysNear;
      } else if (distanceKm <= cfg.midMaxKm) {
        baseFee = cfg.baseFeeMid;
        estimatedDays = cfg.estimatedDaysMid;
      } else {
        baseFee = cfg.baseFeeFar;
        estimatedDays = cfg.estimatedDaysFar;
      }

      const tier1Kg = Math.min(
        Math.max(0, totalWeightKg - cfg.freeKg),
        cfg.tier1SpanKg,
      );
      const tier2Kg = Math.max(0, totalWeightKg - cfg.tier2StartsAtKg);
      rawFee =
        baseFee + tier1Kg * cfg.tier1PerKg + tier2Kg * cfg.tier2PerKg;
    }

    const shippingFee = Math.round(rawFee);
    const isHighShippingRatio =
      input.subTotal > 0
        ? shippingFee >
          SHIPPING_CONFIG.highShippingRatioThreshold * input.subTotal
        : shippingFee > 0;

    return {
      shippingMethod,
      distanceKm,
      totalWeightKg,
      shippingFee,
      estimatedDays,
      isHighShippingRatio,
      distanceSource,
      feeSource: 'ESTIMATED_SIMULATION',
      isFallback,
      shippingNote: SHIPPING_CONFIG.simulatedShippingNote,
    };
  }
}
