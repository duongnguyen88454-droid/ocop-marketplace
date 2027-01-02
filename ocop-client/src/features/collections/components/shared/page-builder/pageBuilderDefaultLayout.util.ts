import type {
  AdminSubmissionProductItem,
  PublicCollectionSummary,
} from '../../../types/collection.types'
import type {
  CollectionPageBuilderData,
  CollectionPageBuilderMetadata,
  SelectedProductRef,
} from '../../../types/collectionPageBuilder.types'

// Tra cứu danh sách sản phẩm mới nhất từ productMap theo productIds (chống dữ liệu chết)
export function resolveProductsByRefs(
  refs: SelectedProductRef[] | undefined,
  productMap: Record<string, AdminSubmissionProductItem>,
): AdminSubmissionProductItem[] {
  const result: AdminSubmissionProductItem[] = []
  const seen = new Set<string>()
  for (const ref of refs ?? []) {
    if (!ref.productId || seen.has(ref.productId)) continue
    const found = productMap[ref.productId]
    if (!found) continue
    seen.add(ref.productId)
    result.push(found)
  }
  return result
}

// Tạo Template mặc định 3 khối (Hero -> Tiêu điểm -> Lưới sản phẩm) khi chiến dịch chưa có layoutConfig
export function buildDefaultCollectionLayout(
  collection: PublicCollectionSummary,
  approvedProducts: AdminSubmissionProductItem[],
): CollectionPageBuilderData {
  const ordered = [...approvedProducts].sort((a, b) => a.sortOrder - b.sortOrder)
  const topSpotlight: SelectedProductRef[] = ordered
    .slice(0, 3)
    .map((item) => ({ productId: item.productId }))

  return {
    root: { props: { title: collection.title } },
    content: [
      {
        type: 'HeroBanner',
        props: {
          id: 'hero-banner-default',
          title: collection.title,
          subtitle: collection.description ?? '',
          seasonBadge: collection.seasonTag,
          bannerUrl: collection.bannerUrl ?? '',
          align: 'left',
          showCountdown: 'yes',
        },
      },
      {
        type: 'SpotlightProducts',
        props: {
          id: 'spotlight-products-default',
          heading: 'Sản phẩm tiêu điểm',
          subheading:
            'Những đặc sản OCOP nổi bật nhất được tuyển chọn cho dịp lễ này.',
          items: topSpotlight,
        },
      },
      {
        type: 'ProductGrid',
        props: {
          id: 'product-grid-default',
          heading: 'Danh mục sản phẩm trong sự kiện',
          subheading:
            'Nguồn hàng trực tiếp từ Hợp tác xã đạt chứng nhận OCOP còn hiệu lực.',
          columns: '4',
          sourceMode: 'auto_remaining',
          items: [],
        },
      },
    ],
    zones: {},
  }
}

// Đóng gói metadata động cho Puck (chỉ đổi tham chiếu khi sản phẩm hoặc danh sách Tiêu điểm thực sự thay đổi)
export function buildBuilderMetadata(
  collection: PublicCollectionSummary,
  approvedProducts: AdminSubmissionProductItem[],
  spotlightProductIds: string[],
): CollectionPageBuilderMetadata {
  const productMap: Record<string, AdminSubmissionProductItem> = {}
  for (const item of approvedProducts) {
    productMap[item.productId] = item
  }

  return {
    collection,
    approvedProducts,
    productMap,
    spotlightProductIds,
  }
}

