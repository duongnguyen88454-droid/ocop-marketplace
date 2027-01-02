/**
 * Cấu hình hằng số biểu phí vận chuyển mô phỏng thuần B2B (Tuần 1).
 *
 * Lưu ý nghiệp vụ:
 * - Sàn TMĐT B2B vận hành theo mô hình kho phân tán, không sở hữu đội xe riêng;
 *   cước vận chuyển thực tế do đối tác bên thứ ba (nhà xe LTL, chành xe, xe tải lạnh) quyết định.
 * - Công thức dưới đây dùng để mô phỏng phí tạm tính, tách quỹ vận chuyển và hiển thị minh bạch cho Buyer.
 */
export const SHIPPING_CONFIG = {
  earthRadiusKm: 6371,
  roadFactor: 1.3,
  defaultMaxExpressKm: 80,
  highShippingRatioThreshold: 0.2,
  simulatedShippingNote:
    'Phí vận chuyển ước lượng (mô phỏng) — cước thực tế phụ thuộc đơn vị vận chuyển bên thứ ba',
  localExpress: {
    baseFee: 20_000,
    freeKm: 5,
    perExtraKm: 2_000,
    freeKg: 10,
    perExtraKg: 1_000,
    estimatedDays: 1,
  },
  consolidatedRoute: {
    baseFee: 30_000,
    freeKg: 10,
    perExtraKg: 2_000,
    estimatedDays: 2,
  },
  standard3pl: {
    nearMaxKm: 100,
    midMaxKm: 500,
    baseFeeNear: 25_000,
    estimatedDaysNear: 2,
    baseFeeMid: 35_000,
    estimatedDaysMid: 3,
    baseFeeFar: 45_000,
    estimatedDaysFar: 4,
    freeKg: 5,
    tier1SpanKg: 15, // Phần 5 -> 20 kg (tối đa 15 kg)
    tier1PerKg: 3_000,
    tier2StartsAtKg: 20,
    tier2PerKg: 1_500,
  },
} as const;
