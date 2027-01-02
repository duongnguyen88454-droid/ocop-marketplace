import { BRAND } from '../../config/brand.ts'
import type { PublicProductDetail } from '../../features/products/types/publicProduct.types.ts'
import type { PublicCooperativeProfile } from '../../features/producers/types/publicCooperative.types.ts'
import type { PublicStoryDetail } from '../../features/stories/types/story.types.ts'
import type { PublicCollectionDetail } from '../../features/collections/types/collection.types.ts'
import type { SeoPage } from '../../types/seo.types.ts'
import { cleanText } from './metadata.ts'
import { wholesaleOffers } from './structuredData.ts'

export function productSeo(product: PublicProductDetail): SeoPage {
  const name = cleanText(product.name)
  const producer = product.cooperative.cooperativeName
  const description = cleanText(product.description) ||
    cleanText(`${name} của ${producer}. Xem giá sỉ theo số lượng và thông tin chứng nhận OCOP.`)
  const image = [...product.images].sort((a, b) => a.sortOrder - b.sortOrder)[0]?.imageUrl
  return {
    path: '/products/' + encodeURIComponent(product.id),
    title: `${name} – ${producer} | ${BRAND.name}`,
    label: name,
    description,
    image,
    entity: {
      '@type': 'Product', name, description,
      manufacturer: { '@type': 'Organization', name: producer },
      offers: wholesaleOffers(product),
    },
  }
}

export function cooperativeSeo(coop: PublicCooperativeProfile): SeoPage {
  const name = coop.cooperativeName
  return {
    path: '/cooperatives/' + encodeURIComponent(coop.id),
    title: `${name} | ${BRAND.name}`,
    label: name,
    description: cleanText(`Ghé gian hàng ${name} tại ${coop.address}. Xem sản phẩm OCOP và thông tin hợp tác xã.`),
    entity: { '@type': 'Organization', name, address: coop.address },
  }
}

export function storySeo(story: PublicStoryDetail): SeoPage {
  return {
    path: '/stories/' + encodeURIComponent(story.slug),
    label: story.title,
    title: cleanText(story.seoTitle || '') || `${story.title} | ${BRAND.name}`,
    description: cleanText(story.seoDescription || '') ||
      cleanText(`Khám phá câu chuyện “${story.title}” trên ${BRAND.name}.`),
    image: story.coverImage,
    article: true,
    entity: {
      '@type': 'Article', headline: story.title,
      datePublished: story.publishedAt || undefined,
      publisher: { '@type': 'Organization', name: BRAND.name },
    },
  }
}

export function collectionSeo(collection: PublicCollectionDetail): SeoPage {
  return {
    path: '/collections/' + encodeURIComponent(collection.slug),
    label: collection.title,
    title: `${collection.title} | ${BRAND.name}`,
    description: cleanText(collection.description || '') ||
      cleanText(`Khám phá đặc sản trong bộ sưu tập ${collection.title} trên ${BRAND.name}.`),
    image: collection.bannerUrl,
    entity: { '@type': 'CollectionPage', name: collection.title },
  }
}
