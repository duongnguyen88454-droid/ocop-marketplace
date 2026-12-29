import type { PublicProductCard } from '../../products/interfaces/public-product.interface.js';
import type { Story } from '../entities/story.entity.js';
import type {
  ManageStoryItem,
  PublicStoryDetail,
  PublicStorySummary,
} from '../interfaces/story.interface.js';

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

