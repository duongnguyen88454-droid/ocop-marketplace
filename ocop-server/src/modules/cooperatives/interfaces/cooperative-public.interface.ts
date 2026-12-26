/**
 * Hồ sơ gian hàng công khai của Hợp tác xã (`GET /api/v1/cooperatives/:coopId`, API #9).
 * Khớp schema `PublicCooperativeProfile` trong `openapi.yaml`.
 * Lưu ý: `avgRating` và `storySlug` tạm trả `null` ở Tuần 1 do DB chưa có bảng `reviews` và `stories`.
 */
export interface PublicCooperativeProfile {
  id: string;
  cooperativeName: string;
  provinceCode: string;
  address: string;
  totalProducts: number;
  totalSoldCount: number;
  avgRating: number | null;
  storySlug: string | null;
  createdAt: Date;
}
