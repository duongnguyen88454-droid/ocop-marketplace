import { useEffect, useMemo, useState } from 'react'

import { getPublicCollectionBySlug } from '../../api/collectionsApi'
import {
  buildBuilderMetadata,
  buildDefaultCollectionLayout,
} from '../../components/shared/page-builder/pageBuilderDefaultLayout.util'
import { collectSpotlightProductIds } from '../../components/shared/page-builder/pageBuilderProductSync.util'
import type {
  CollectionSubmissionItem,
  PublicCollectionDetail,
  PublicCollectionProductItem,
} from '../../types/collection.types'
import type { CollectionPageBuilderData } from '../../types/collectionPageBuilder.types'

function mapPublicProductToDisplayItem(
  collectionId: string,
  item: PublicCollectionProductItem,
): CollectionSubmissionItem {
  return {
    collectionId,
    productId: item.productId,
    productName: item.name,
    thumbnailUrl: item.thumbnailUrl,
    cooperativeName: item.cooperativeName,
    provinceCode: item.provinceCode,
    ocopStar: item.ocopStar,
    availableStock: item.availableStock,
    moq: item.moq,
    wholesalePrice: item.minUnitPrice,
    weightKg: item.weightKg ?? 0,
    description: '',
    ocopDecisionNumber: null,
    ocopCertExpiry: null,
    ocopCertFileUrl: null,
    status: 'APPROVED',
    sortOrder: item.sortOrder,
    rejectReason: null,
    submittedAt: '',
  }
}

// Hook tải chi tiết Bộ sưu tập đang LIVE theo slug từ API thật cho phía Buyer (tự ẩn sản phẩm hết hàng)
export function usePublicCollectionDetail(slug: string) {
  const [collection, setCollection] = useState<PublicCollectionDetail | null>(
    null,
  )
  const [isLoading, setIsLoading] = useState(() => Boolean(slug))

  useEffect(() => {
    if (!slug) return
    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      try {
        const detail = await getPublicCollectionBySlug(slug)
        if (!cancelled) setCollection(detail)
      } catch {
        if (!cancelled) setCollection(null)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [slug])

  const products = useMemo<CollectionSubmissionItem[]>(() => {
    if (!collection) return []
    return collection.products
      .filter((item) => item.availableStock > 0)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => mapPublicProductToDisplayItem(collection.id, item))
  }, [collection])

  const layoutData = useMemo<CollectionPageBuilderData | null>(() => {
    if (!collection) return null
    if (collection.layoutConfig) {
      return collection.layoutConfig as unknown as CollectionPageBuilderData
    }
    return buildDefaultCollectionLayout(collection, products)
  }, [collection, products])

  const metadata = useMemo(() => {
    if (!collection || !layoutData) return null
    const spotlightIds = collectSpotlightProductIds(layoutData)
    return buildBuilderMetadata(collection, products, spotlightIds)
  }, [collection, layoutData, products])

  return {
    collection,
    products,
    layoutData,
    metadata,
    isLoading,
  }
}
