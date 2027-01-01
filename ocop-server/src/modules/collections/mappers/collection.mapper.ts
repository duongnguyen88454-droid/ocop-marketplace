import type { Collection } from '../entities/collection.entity.js';
import type {
  AdminCollectionItem,
  CollectionComputedStatus,
  CollectionSubmissionItem,
  PublicCollectionSummary,
} from '../interfaces/collection.interface.js';
import type { SubmissionRawRow } from '../interfaces/collections-repository.interface.js';

// Chuẩn hóa giá trị thời gian (Date hoặc chuỗi từ DB) sang định dạng ISO 8601
export function toIsoDateString(value: Date | string): string {
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

// Ánh xạ 1 dòng raw SQL từ bảng collection_products sang chuẩn API CollectionSubmissionItem (kèm giá sỉ, mô tả & chứng nhận OCOP)
export function toCollectionSubmissionItem(
  row: SubmissionRawRow,
): CollectionSubmissionItem {
  return {
    collectionId: row.collection_id,
    productId: row.product_id,
    productName: row.product_name,
    thumbnailUrl: row.thumbnail_url,
    cooperativeName: row.cooperative_name,
    provinceCode: row.province_code,
    ocopStar: row.ocop_star ?? 3,
    availableStock: Number(row.available_stock ?? 0),
    moq: Number(row.moq ?? 1),
    wholesalePrice: Number(row.wholesale_price ?? 0),
    weightKg: Number(row.weight_kg ?? 0),
    description: row.description ?? '',
    ocopDecisionNumber: row.ocop_decision_number ?? null,
    ocopCertExpiry: row.ocop_cert_expiry ?? null,
    ocopCertFileUrl: row.ocop_cert_file_url ?? null,
    status: row.status,
    sortOrder: Number(row.sort_order ?? 0),
    rejectReason: row.reject_reason,
    submittedAt: toIsoDateString(row.submitted_at),
  };
}

/**
 * Tính trạng thái động (7 trạng thái vòng đời) của chiến dịch dựa trên `isActive`, `publishedAt` và thời điểm hiện tại:
 * - `!isActive && !publishedAt` -> `DRAFT` (Nháp, chưa từng mở)
 * - `!isActive && publishedAt` -> `DISABLED` (Đã từng mở nhưng bị Admin tạm tắt)
 * - `now >= endDate` -> `ENDED`
 * - `now >= startDate && now < endDate` -> `LIVE`
 * - `now < registrationStart` -> `UPCOMING` (Chưa đến giờ mở đăng ký)
 * - `registrationStart <= now <= registrationDeadline` -> `OPEN` (Đang mở đăng ký cho HTX)
 * - `registrationDeadline < now < startDate` -> `SCHEDULED` (Đã đóng đăng ký, chờ lên sóng)
 */
export function computeCollectionStatus(
  collection: Pick<
    Collection,
    | 'isActive'
    | 'publishedAt'
    | 'registrationStart'
    | 'registrationDeadline'
    | 'startDate'
    | 'endDate'
  >,
  now: Date = new Date(),
): CollectionComputedStatus {
  if (!collection.isActive) {
    return collection.publishedAt ? 'DISABLED' : 'DRAFT';
  }
  if (now >= collection.endDate) return 'ENDED';
  if (now >= collection.startDate) return 'LIVE';
  if (now < collection.registrationStart) return 'UPCOMING';
  if (now <= collection.registrationDeadline) return 'OPEN';
  return 'SCHEDULED';
}

// Chuyển entity Collection sang bản tóm tắt công khai (PublicCollectionSummary) kèm số sản phẩm đã duyệt
export function toPublicCollectionSummary(
  collection: Collection,
  productCount: number,
): PublicCollectionSummary {
  return {
    id: collection.id,
    slug: collection.slug,
    title: collection.title,
    description: collection.description,
    bannerUrl: collection.bannerUrl,
    seasonTag: collection.seasonTag,
    priority: collection.priority,
    showOnHero: collection.showOnHero,
    startDate: collection.startDate.toISOString(),
    endDate: collection.endDate.toISOString(),
    productCount,
  };
}

// Chuyển entity Collection sang dữ liệu quản trị (AdminCollectionItem) kèm trạng thái động, layoutConfig và bộ đếm duyệt
export function toAdminCollectionItem(
  collection: Collection,
  counts: { pendingCount: number; approvedCount: number },
  now: Date = new Date(),
): AdminCollectionItem {
  return {
    ...toPublicCollectionSummary(collection, counts.approvedCount),
    registrationStart: collection.registrationStart.toISOString(),
    registrationDeadline: collection.registrationDeadline.toISOString(),
    maxProductsPerCoop: collection.maxProductsPerCoop,
    minOcopStar: collection.minOcopStar,
    minAvailableStock: collection.minAvailableStock,
    isActive: collection.isActive,
    publishedAt: collection.publishedAt
      ? collection.publishedAt.toISOString()
      : null,
    layoutConfig: collection.layoutConfig ?? null,
    computedStatus: computeCollectionStatus(collection, now),
    pendingCount: counts.pendingCount,
    approvedCount: counts.approvedCount,
  };
}
