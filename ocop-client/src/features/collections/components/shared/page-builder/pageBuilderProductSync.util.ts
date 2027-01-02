import type { AdminSubmissionProductItem } from '../../../types/collection.types'
import type {
  CollectionPageBuilderData,
  ProductGridBlockProps,
  SpotlightProductsBlockProps,
} from '../../../types/collectionPageBuilder.types'

// Trích danh sách productId đang nằm trong khối Spotlight để lưới tự động không lặp lại
export function collectSpotlightProductIds(
  data: CollectionPageBuilderData,
): string[] {
  const ids: string[] = []
  const seen = new Set<string>()
  for (const block of data.content) {
    if (block.type !== 'SpotlightProducts') continue
    const props = block.props as unknown as SpotlightProductsBlockProps
    for (const ref of props.items ?? []) {
      if (ref.productId && !seen.has(ref.productId)) {
        seen.add(ref.productId)
        ids.push(ref.productId)
      }
    }
  }
  return ids
}

// Trích thứ tự productIds từ trên xuống (Spotlight -> ProductGrid thủ công -> SP còn lại) để đồng bộ sortOrder BE
export function extractOrderedProductIds(
  data: CollectionPageBuilderData,
  approvedProducts: AdminSubmissionProductItem[],
): string[] {
  const approvedSet = new Set(approvedProducts.map((p) => p.productId))
  const ordered: string[] = []
  const seen = new Set<string>()

  const pushIfValid = (productId: string | undefined) => {
    if (!productId || seen.has(productId) || !approvedSet.has(productId)) return
    seen.add(productId)
    ordered.push(productId)
  }

  for (const block of data.content) {
    if (block.type === 'SpotlightProducts') {
      const props = block.props as unknown as SpotlightProductsBlockProps
      for (const ref of props.items ?? []) {
        pushIfValid(ref.productId)
      }
    } else if (block.type === 'ProductGrid') {
      const props = block.props as unknown as ProductGridBlockProps
      if (props.sourceMode === 'manual') {
        for (const ref of props.items ?? []) {
          pushIfValid(ref.productId)
        }
      }
    }
  }

  const remaining = [...approvedProducts].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  )
  for (const item of remaining) {
    pushIfValid(item.productId)
  }

  return ordered
}

// Khi Admin gỡ 1 sản phẩm ở Tab 1 -> tự động xóa tham chiếu khỏi các Block Spotlight/Grid để chống Stale Data
export function pruneRemovedProductFromLayout(
  data: CollectionPageBuilderData,
  removedProductId: string,
): CollectionPageBuilderData {
  const nextContent: CollectionPageBuilderData['content'] = data.content.map(
    (block) => {
      if (block.type === 'SpotlightProducts') {
        return {
          ...block,
          props: {
            ...block.props,
            items: (block.props.items ?? []).filter(
              (ref) => ref.productId !== removedProductId,
            ),
          },
        }
      }
      if (block.type === 'ProductGrid') {
        return {
          ...block,
          props: {
            ...block.props,
            items: (block.props.items ?? []).filter(
              (ref) => ref.productId !== removedProductId,
            ),
          },
        }
      }
      return block
    },
  )

  return { ...data, content: nextContent }
}

