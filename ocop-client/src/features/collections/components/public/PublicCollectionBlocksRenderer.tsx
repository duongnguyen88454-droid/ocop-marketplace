import type { CollectionSubmissionItem } from '../../types/collection.types'
import type {
  CollectionPageBuilderData,
  CollectionPageBuilderMetadata,
} from '../../types/collectionPageBuilder.types'
import { HeroBannerBlock } from '../shared/page-builder/blocks/HeroBannerBlock'
import { ProductGridBlock } from '../shared/page-builder/blocks/ProductGridBlock'
import { PromoBannerBlock } from '../shared/page-builder/blocks/PromoBannerBlock'
import { SpotlightProductsBlock } from '../shared/page-builder/blocks/SpotlightProductsBlock'
import { StoryCalloutBlock } from '../shared/page-builder/blocks/StoryCalloutBlock'
import { resolveProductsByRefs } from '../shared/page-builder/pageBuilderDefaultLayout.util'

interface PublicCollectionBlocksRendererProps {
  layoutData: CollectionPageBuilderData
  metadata: CollectionPageBuilderMetadata
}

// Renderer siêu nhẹ cho phía Buyer: vẽ trực tiếp 5 Block dùng chung từ JSON layoutConfig (0 byte Puck Editor)
export function PublicCollectionBlocksRenderer({
  layoutData,
  metadata,
}: PublicCollectionBlocksRendererProps) {
  const spotlightSet = new Set(metadata.spotlightProductIds)

  const renderedBlocks = layoutData.content.map((block, index) => {
    const key = block.props.id || `${block.type}-${index}`

    if (block.type === 'HeroBanner') {
      return (
        <HeroBannerBlock
          key={key}
          {...block.props}
          startDate={metadata.collection.startDate}
          endDate={metadata.collection.endDate}
        />
      )
    }

    if (block.type === 'SpotlightProducts') {
      const products = resolveProductsByRefs(
        block.props.items,
        metadata.productMap,
      )
      if (products.length === 0) return null
      return (
        <SpotlightProductsBlock
          key={key}
          {...block.props}
          products={products}
          isEditMode={false}
        />
      )
    }

    if (block.type === 'ProductGrid') {
      let resolved: CollectionSubmissionItem[]
      if (block.props.sourceMode === 'manual') {
        resolved = resolveProductsByRefs(block.props.items, metadata.productMap)
      } else if (block.props.sourceMode === 'auto_all') {
        resolved = metadata.approvedProducts
      } else {
        resolved = metadata.approvedProducts.filter(
          (item) => !spotlightSet.has(item.productId),
        )
      }
      if (resolved.length === 0) return null
      return (
        <ProductGridBlock
          key={key}
          {...block.props}
          products={resolved}
          isEditMode={false}
        />
      )
    }

    if (block.type === 'PromoBanner') {
      return <PromoBannerBlock key={key} {...block.props} />
    }

    if (block.type === 'StoryCallout') {
      return <StoryCalloutBlock key={key} {...block.props} />
    }

    return null
  })

  return <div className="min-h-[65vh] bg-background pb-12">{renderedBlocks}</div>
}
