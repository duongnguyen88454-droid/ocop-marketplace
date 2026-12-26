import { Injectable } from '@nestjs/common';
import { SHIPPING_CONFIG } from './shipping.config.js';
import type { DistanceResult, GeoPoint } from './shipping.types.js';

export const DISTANCE_PROVIDER = Symbol('DISTANCE_PROVIDER');

/**
 * Interface trừu tượng hóa dịch vụ tính khoảng cách đường bộ giữa kho HTX và điểm giao hàng.
 * Thiết kế sẵn để sau Tuần 1 có thể thay/bọc bằng OSRM hoặc Goong Maps mà giữ Haversine * 1.3 làm fallback.
 */
export interface IDistanceProvider {
  calculateDistance(
    origin: GeoPoint,
    destination: GeoPoint,
  ): Promise<DistanceResult> | DistanceResult;
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function assertValidGeoPoint(point: GeoPoint, label: string): void {
  if (
    !Number.isFinite(point.lat) ||
    !Number.isFinite(point.lng) ||
    point.lat < -90 ||
    point.lat > 90 ||
    point.lng < -180 ||
    point.lng > 180
  ) {
    throw new Error(`Tọa độ ${label} không hợp lệ: (${point.lat}, ${point.lng})`);
  }
}

/**
 * Bản cài đặt Tuần 1 dùng công thức Haversine (R = 6371 km) nhân hệ số quanh co đường bộ `roadFactor = 1.3`,
 * làm tròn đến 1 chữ số thập phân.
 */
@Injectable()
export class HaversineDistanceProvider implements IDistanceProvider {
  calculateDistance(origin: GeoPoint, destination: GeoPoint): DistanceResult {
    assertValidGeoPoint(origin, 'kho HTX');
    assertValidGeoPoint(destination, 'điểm giao hàng');

    const dLat = toRadians(destination.lat - origin.lat);
    const dLng = toRadians(destination.lng - origin.lng);
    const lat1 = toRadians(origin.lat);
    const lat2 = toRadians(destination.lat);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    // Kẹp a trong [0, 1] để tránh sai số dấu phẩy động gây NaN ở Math.sqrt(1 - a)
    const clampedA = Math.min(1, Math.max(0, a));
    const straightKm =
      2 *
      SHIPPING_CONFIG.earthRadiusKm *
      Math.atan2(Math.sqrt(clampedA), Math.sqrt(1 - clampedA));

    const estimatedRoadKm = straightKm * SHIPPING_CONFIG.roadFactor;
    const distanceKm = Math.round(estimatedRoadKm * 10) / 10;

    return {
      distanceKm,
      distanceSource: 'HAVERSINE_ESTIMATED',
      isFallback: false,
    };
  }
}
