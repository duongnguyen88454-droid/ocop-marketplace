import type { OcopCertificate } from '../entities/ocop-certificate.entity.js';
import type {
  OcopCertificateDetail,
  OcopCertificateSummary,
} from '../interfaces/certificate.interface.js';

/**
 * Map Entity `OcopCertificate` (đã JOIN `product` và `product.cooperative`) sang dạng tóm tắt nhẹ.
 * Lưu ý: DB lưu `starRating` kiểu smallint (`number`), khi trả API chuyển thành chuỗi `'3' | '4' | '5'`
 * để khớp đúng schema `OcopCertificateSummary` trong `openapi.yaml`.
 */
export function toOcopCertificateSummary(
  cert: OcopCertificate,
): OcopCertificateSummary {
  return {
    id: cert.id,
    productName: cert.product.name,
    cooperativeName: cert.product.cooperative.cooperativeName,
    starRating: String(cert.starRating) as '3' | '4' | '5',
    status: cert.status,
    createdAt: cert.createdAt,
  };
}

/**
 * Map Entity `OcopCertificate` sang dữ liệu chi tiết đầy đủ cho Admin xem xét duyệt/từ chối.
 */
export function toOcopCertificateDetail(
  cert: OcopCertificate,
): OcopCertificateDetail {
  const sortedImages = [...(cert.product.images ?? [])]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => ({
      id: img.id,
      imageUrl: img.imageUrl,
      sortOrder: img.sortOrder,
    }));

  const sortedTiers = [...(cert.product.tiers ?? [])]
    .sort((a, b) => a.minQuantity - b.minQuantity)
    .map((tier) => ({
      minQuantity: tier.minQuantity,
      unitPrice: tier.unitPrice,
    }));

  return {
    ...toOcopCertificateSummary(cert),
    productId: cert.productId,
    coopId: cert.product.coopId,
    productDescription: cert.product.description,
    productWeightKg: cert.product.weightKg,
    productIsPerishable: cert.product.isPerishable,
    productImages: sortedImages,
    productTiers: sortedTiers,
    decisionNumber: cert.decisionNumber,
    issueDate: cert.issueDate,
    expiryDate: cert.expiryDate,
    rejectReason: cert.rejectReason,
    certFileUrl: cert.certFileUrl,
    reviewedByName: cert.reviewer?.fullName ?? null,
    reviewedAt: cert.reviewedAt,
  };
}
