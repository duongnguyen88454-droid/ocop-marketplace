import type { ShippingMethod } from '../../../common/enums/index.js';

/**
 * File định nghĩa kiểu dữ liệu vào/ra cho module tính phí vận chuyển mô phỏng B2B (`shipping/`).
 * Tách riêng khỏi Controller và Use Case để dễ unit test và dễ cắm API đường bộ thật (OSRM/Goong) sau Tuần 1.
 */
export interface GeoPoint {
  lat: number;
  lng: number;
}

export type DistanceSource = 'HAVERSINE_ESTIMATED';

export type FeeSource = 'ESTIMATED_SIMULATION';

export interface DistanceResult {
  distanceKm: number;
  distanceSource: DistanceSource;
  isFallback: boolean;
}

export interface ShippingCalcItemInput {
  isPerishable: boolean;
  weightKg: number;
  quantity: number;
  maxExpressKm?: number;
}

export interface ShippingCalculationInput {
  origin: GeoPoint;
  destination: GeoPoint;
  subTotal: number;
  items: readonly ShippingCalcItemInput[];
}

export interface ShippingCalculationResult {
  shippingMethod: ShippingMethod;
  distanceKm: number;
  totalWeightKg: number;
  shippingFee: number;
  estimatedDays: number;
  isHighShippingRatio: boolean;
  distanceSource: DistanceSource;
  feeSource: FeeSource;
  isFallback: boolean;
  shippingNote: string;
}
