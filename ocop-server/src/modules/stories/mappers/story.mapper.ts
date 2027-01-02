import type { PublicProductCard } from '../../products/interfaces/public-product.interface.js';
import type { Story } from '../entities/story.entity.js';
import type {
  AttachedProductRawRow,
  ManageStoryRawRow,
} from '../interfaces/stories-repository.interface.js';
import type {
  ManageStoryItem,
  PublicStoryDetail,
  PublicStorySummary,
} from '../interfaces/story.interface.js';

// Chuẩn hóa giá trị thời gian từ Postgres (Date hoặc string) sang chuỗi ISO-8601
export function toIsoString(value: Date | string): string {
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

// Ánh xạ entity `Story` sang bản tóm tắt công khai trên Storefront
export function toPublicStorySummary(story: Story): PublicStorySummary {
  return {
    id: story.id,
    title: story.title,
    slug: story.slug,
    coverImage: story.coverImage,
    region: story.region,
    provinceCode: story.provinceCode,
    isPinned: story.isPinned,
    pinOrder: story.pinOrder,
    coopId: story.coopId,
    cooperativeName: story.cooperative?.cooperativeName ?? null,
    seoDescription: story.seoDescription,
    publishedAt: story.publishedAt ? story.publishedAt.toISOString() : null,
  };
}

// Ánh xạ entity `Story` kèm danh sách sản phẩm đính kèm sang chi tiết bài viết công khai
export function toPublicStoryDetail(
  story: Story,
  products: PublicProductCard[],
): PublicStoryDetail {
  return {
    ...toPublicStorySummary(story),
    seoTitle: story.seoTitle,
    content: story.content,
    products,
  };
}

// Ánh xạ entity `Story` (kèm `storyProducts`) sang dữ liệu quản lý đầy đủ cho HTX & ADMIN
export function toManageStoryItem(story: Story): ManageStoryItem {
  const productIds = (story.storyProducts ?? [])
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((sp) => sp.productId);

  return {
    ...toPublicStorySummary(story),
    status: story.status,
    hasPendingEdit: story.pendingPayload !== null,
    pendingPayload: story.pendingPayload,
    rejectReason: story.rejectReason,
    seoTitle: story.seoTitle,
    content: story.content,
    productIds,
    createdAt: story.createdAt.toISOString(),
    updatedAt: story.updatedAt.toISOString(),
  };
}

// Ánh xạ dòng SQL thô (`snake_case`) của sản phẩm đính kèm sang thẻ sản phẩm công khai (`camelCase`)
export function toAttachedProductCard(
  row: AttachedProductRawRow,
): PublicProductCard {
  return {
    id: row.id,
    name: row.name,
    thumbnailUrl: row.thumbnail_url,
    coopId: row.coop_id,
    cooperativeName: row.cooperative_name,
    provinceCode: row.province_code,
    ocopStar: row.ocop_star ?? 3,
    ratingAvg: Number(row.rating_avg ?? 0),
    soldCount: Number(row.sold_count ?? 0),
    isPerishable: row.is_perishable,
    weightKg: Number(row.weight_kg ?? 0),
    minUnitPrice: Number(row.min_unit_price ?? 0),
    moq: Number(row.moq ?? 1),
    availableStock: Number(row.available_stock ?? 0),
  };
}

// Ánh xạ dòng SQL thô (`snake_case`) từ truy vấn danh sách quản lý sang `ManageStoryItem`
export function toManageStoryItemFromRaw(
  row: ManageStoryRawRow,
): ManageStoryItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    coverImage: row.cover_image,
    region: row.region,
    provinceCode: row.province_code,
    isPinned: row.is_pinned,
    pinOrder: row.pin_order !== null ? Number(row.pin_order) : null,
    coopId: row.coop_id,
    cooperativeName: row.cooperative_name,
    seoDescription: row.seo_description,
    seoTitle: row.seo_title,
    publishedAt: row.published_at ? toIsoString(row.published_at) : null,
    status: row.status,
    hasPendingEdit: Boolean(row.has_pending_edit),
    pendingPayload: null,
    rejectReason: row.reject_reason,
    content: '',
    productIds: Array.isArray(row.product_ids) ? row.product_ids : [],
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

