import type {
  ProductImageItem,
  WholesaleTierItem,
} from './htx-product.interface.js';

/**
 * Thẻ sản phẩm công khai trên Trang chủ, Trang tìm kiếm và Gian hàng HTX (`GET /api/v1/products`).
 * Khớp schema `PublicProductCard` trong `openapi.yaml`.
 */
export interface PublicProductCard {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  ocopStar: number;
  ratingAvg: number;
  soldCount: number;
  isPerishable: boolean;
  weightKg: number;
  minUnitPrice: number;
  moq: number;
  availableStock: number;
}

/**
 * Chi tiết đầy đủ 1 sản phẩm OCOP công khai (`GET /api/v1/products/:productId`).
 * Khớp schema `PublicProductDetail` trong `openapi.yaml`.
 */
export interface PublicProductDetail {
  id: string;
  name: string;
  description: string;
  images: ProductImageItem[];
  weightKg: number;
  isPerishable: boolean;
  ocopStar: number;
  ratingAvg: number;
  soldCount: number;
  tiers: WholesaleTierItem[];
  availableStock: number;
  cooperative: {
    id: string;
    cooperativeName: string;
    provinceCode: string;
    address: string;
  };
  certificate: {
    starRating: '3' | '4' | '5';
    decisionNumber: string;
    issueDate: string;
    expiryDate: string;
  };
}
