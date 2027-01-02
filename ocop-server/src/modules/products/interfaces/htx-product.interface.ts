import type { ApprovalStatus } from '../../../common/enums/index.js';
import type { ProductCampaignLockInfo } from '../../collections/interfaces/collection.interface.js';

export type ProductCertificateStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED';

export interface WholesaleTierItem {
  minQuantity: number;
  unitPrice: number;
}

export interface ProductImageItem {
  id: string;
  imageUrl: string;
  sortOrder: number;
}

/**
 * Thông tin gọn nhẹ của 1 sản phẩm trong danh sách `GET /api/v1/htx/products`.
 * Không chứa ảnh Base64 (`images`) để tối ưu tốc độ tải bảng.
 */
export interface HtxProductSummary {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  ocopStar: number | null;
  ratingAvg: number;
  soldCount: number;
  isActive: boolean;
  latestCertificateStatus: ProductCertificateStatus | null;
  tiers: WholesaleTierItem[];
  createdAt: Date;
}

/**
 * Thông tin đầy đủ của 1 sản phẩm (khớp schema `Product` trong `openapi.yaml`).
 */
export interface ProductResponse {
  id: string;
  coopId: string;
  name: string;
  description: string;
  images: ProductImageItem[];
  isPerishable: boolean;
  weightKg: number;
  ocopStar: number | null;
  ratingAvg: number;
  soldCount: number;
  isActive: boolean;
  tiers: WholesaleTierItem[];
}

/**
 * Kết quả trả về khi HTX đăng sản phẩm mới (`POST /api/v1/htx/products`).
 */
export interface CreateHtxProductResponse extends ProductResponse {
  certificate: {
    id: string;
    status: ApprovalStatus.PENDING;
  };
}

/**
 * Thông tin chứng nhận OCOP mới nhất đính kèm trong chi tiết sản phẩm HTX (kèm ảnh certFileUrl để xem/nộp lại).
 */
export interface HtxProductLatestCertificate {
  id: string;
  starRating: '3' | '4' | '5';
  decisionNumber: string;
  issueDate: string;
  expiryDate: string;
  certFileUrl: string;
  status: ProductCertificateStatus;
  rejectReason: string | null;
}

/**
 * Chi tiết sản phẩm dành cho HTX (`GET /api/v1/htx/products/:productId`).
 */
export interface HtxProductDetail extends ProductResponse {
  latestCertificate: HtxProductLatestCertificate | null;
  campaignLock?: ProductCampaignLockInfo | null;
}
