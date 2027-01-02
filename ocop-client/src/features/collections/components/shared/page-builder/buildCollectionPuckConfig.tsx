import type { Config } from '@puckeditor/core'

import type {
  AdminCollectionItem,
  AdminSubmissionProductItem,
} from '../../../types/collection.types'
import type {
  CollectionPageBuilderProps,
  SelectedProductRef,
} from '../../../types/collectionPageBuilder.types'
import {
  createHeroBannerConfig,
  createPromoBannerConfig,
} from './configs/heroAndPromoBlockConfigs'
import { createProductGridBlockConfig } from './configs/productGridBlockConfig'
import { createSpotlightBlockConfig } from './configs/spotlightBlockConfig'
import { createStoryCalloutConfig } from './configs/storyBlockConfig'

// Ráp Puck Config tổng thể từ 5 cấu hình khối tách riêng (dùng chung cho Admin Editor & trang Buyer)
export function buildCollectionPuckConfig(
  collection: AdminCollectionItem,
  approvedProducts: AdminSubmissionProductItem[],
): Config<CollectionPageBuilderProps> {
  const productSelectOptions = [
    { label: '— Chọn sản phẩm đã duyệt —', value: '' },
    ...approvedProducts.map((item) => ({
      label: `${item.productName} (${item.ocopStar}★)`,
      value: item.productId,
    })),
  ]

  const getProductSummary = (item: SelectedProductRef, index?: number) => {
    const found = approvedProducts.find((p) => p.productId === item.productId)
    const prefix = index !== undefined ? `#${index + 1} · ` : ''
    return found ? `${prefix}${found.productName}` : `${prefix}Chưa chọn SP`
  }

  return {
    categories: {
      hero: {
        title: 'Đầu trang & Quảng bá',
        components: ['HeroBanner', 'PromoBanner'],
      },
      products: {
        title: 'Trưng bày sản phẩm',
        components: ['SpotlightProducts', 'ProductGrid'],
      },
      story: {
        title: 'Nội dung & Câu chuyện',
        components: ['StoryCallout'],
      },
    },
    root: {
      render: ({ children }) => (
        <div className="min-h-full bg-background pb-10 text-foreground">
          {children}
        </div>
      ),
    },
    components: {
      HeroBanner: createHeroBannerConfig(collection),
      SpotlightProducts: createSpotlightBlockConfig(
        approvedProducts,
        productSelectOptions,
        getProductSummary,
      ),
      ProductGrid: createProductGridBlockConfig(
        approvedProducts,
        productSelectOptions,
        getProductSummary,
      ),
      PromoBanner: createPromoBannerConfig(),
      StoryCallout: createStoryCalloutConfig(),
    },
  }
}
