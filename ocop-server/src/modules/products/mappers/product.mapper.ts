import { ApprovalStatus } from '../../../common/enums/index.js';
import type { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import type { ProductImage } from '../entities/product-image.entity.js';
import type { Product } from '../entities/product.entity.js';
import type { WholesaleTier } from '../entities/wholesale-tier.entity.js';
import type {
  CreateHtxProductResponse,
  HtxProductDetail,
  HtxProductSummary,
  ProductCertificateStatus,
  ProductResponse,
} from '../interfaces/htx-product.interface.js';

// Xác định trạng thái hiệu lực của chứng nhận OCOP (trả EXPIRED nếu đã APPROVED nhưng quá hạn)
export function resolveCertificateStatus(
  certificate: Pick<OcopCertificate, 'status' | 'expiryDate'> | null | undefined,
): ProductCertificateStatus | null {
  if (!certificate) {
    return null;
  }

  if (certificate.status === ApprovalStatus.APPROVED) {
    const today = new Date().toISOString().slice(0, 10);
    if (certificate.expiryDate < today) {
      return 'EXPIRED';
    }
  }

  return certificate.status;
}

// Chuyển Entity Product kèm bảng giá sỉ, ảnh đại diện và chứng nhận mới nhất thành HtxProductSummary
export function toHtxProductSummary(
  product: Product,
  tiers: WholesaleTier[],
  latestCertificate: Pick<OcopCertificate, 'status' | 'expiryDate'> | null,
  thumbnailUrl: string | null = null,
): HtxProductSummary {
  return {
    id: product.id,
    name: product.name,
    thumbnailUrl,
    ocopStar: product.ocopStar,
    ratingAvg: product.ratingAvg,
    soldCount: product.soldCount,
    isActive: product.isActive,
    latestCertificateStatus: resolveCertificateStatus(latestCertificate),
    tiers: tiers.map((tier) => ({
      minQuantity: tier.minQuantity,
      unitPrice: tier.unitPrice,
    })),
    createdAt: product.createdAt,
  };
}

// Chuyển Entity Product kèm ảnh và bậc giá sỉ thành ProductResponse chuẩn
export function toProductResponse(
  product: Product,
  images: ProductImage[],
  tiers: WholesaleTier[],
): ProductResponse {
  return {
    id: product.id,
    coopId: product.coopId,
    name: product.name,
    description: product.description,
    images: images.map((img) => ({
      id: img.id,
      imageUrl: img.imageUrl,
      sortOrder: img.sortOrder,
    })),
    isPerishable: product.isPerishable,
    weightKg: product.weightKg,
    ocopStar: product.ocopStar,
    ratingAvg: product.ratingAvg,
    soldCount: product.soldCount,
    isActive: product.isActive,
    tiers: tiers.map((tier) => ({
      minQuantity: tier.minQuantity,
      unitPrice: tier.unitPrice,
    })),
  };
}

// Chuyển kết quả tạo sản phẩm mới kèm chứng nhận OCOP đang PENDING thành CreateHtxProductResponse
export function toCreateHtxProductResponse(
  product: Product,
  images: ProductImage[],
  tiers: WholesaleTier[],
  certificate: OcopCertificate,
): CreateHtxProductResponse {
  return {
    ...toProductResponse(product, images, tiers),
    certificate: {
      id: certificate.id,
      status: ApprovalStatus.PENDING,
    },
  };
}

// Chuyển dữ liệu chi tiết sản phẩm HTX (kèm ảnh, bảng giá sỉ và chứng nhận OCOP mới nhất) thành HtxProductDetail
export function toHtxProductDetail(
  product: Product,
  images: ProductImage[],
  tiers: WholesaleTier[],
  latestCertificate: Pick<
    OcopCertificate,
    | 'id'
    | 'starRating'
    | 'decisionNumber'
    | 'issueDate'
    | 'expiryDate'
    | 'certFileUrl'
    | 'status'
    | 'rejectReason'
  > | null,
): HtxProductDetail {
  const resolvedStatus = resolveCertificateStatus(latestCertificate);

  return {
    ...toProductResponse(product, images, tiers),
    latestCertificate:
      latestCertificate && resolvedStatus
        ? {
            id: latestCertificate.id,
            starRating: String(latestCertificate.starRating) as '3' | '4' | '5',
            decisionNumber: latestCertificate.decisionNumber,
            issueDate: latestCertificate.issueDate,
            expiryDate: latestCertificate.expiryDate,
            certFileUrl: latestCertificate.certFileUrl,
            status: resolvedStatus,
            rejectReason: latestCertificate.rejectReason,
          }
        : null,
  };
}
