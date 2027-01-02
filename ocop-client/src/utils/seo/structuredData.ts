import { BRAND } from '../../config/brand.ts'
import type { PublicProductDetail } from '../../features/products/types/publicProduct.types.ts'
import type { SeoPage, SchemaNode } from '../../types/seo.types.ts'

// Giá theo từng bậc mua sỉ, không dùng giá thấp nhất cho mọi số lượng.
export function wholesaleOffers(product: PublicProductDetail) {
  const tiers = [...product.tiers].sort((a, b) => a.minQuantity - b.minQuantity)
  if (!tiers.length) return undefined
  return tiers.map(({ minQuantity, unitPrice }, index) => {
    const next = tiers[index + 1]
    return {
      '@type': 'Offer',
      price: unitPrice,
      priceCurrency: 'VND',
      eligibleQuantity: {
        '@type': 'QuantitativeValue',
        minValue: minQuantity,
        maxValue: next ? next.minQuantity - 1 : undefined,
      },
      availability: product.availableStock >= minQuantity
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: product.cooperative.cooperativeName },
    }
  })
}

export function structuredData(page: SeoPage, canonical: string, image: string) {
  const home = new URL('/', canonical).href
  if (page.path === '/') {
    const publisher = { '@type': 'Organization', '@id': home + '#organization', name: BRAND.name, url: home }
    return serializeGraph([
      { '@type': 'WebSite', name: BRAND.name, url: home, publisher: { '@id': publisher['@id'] } },
      publisher,
    ])
  }
  const trail = [{ name: 'Trang chủ', item: home }]
  if (page.path.startsWith('/products/')) {
    trail.push({ name: 'Sản phẩm', item: home + 'products' })
  }
  if (page.path.startsWith('/stories/')) {
    trail.push({ name: 'Câu chuyện', item: home + 'stories' })
  }
  const name = page.label || page.title.split(' | ')[0]
  trail.push({ name, item: canonical })
  return serializeGraph([
    {
      ...(page.entity || { '@type': 'CollectionPage', name }),
      url: canonical,
      description: page.description,
      image: page.image ? image : undefined,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((step, i) => ({ '@type': 'ListItem', position: i + 1, ...step })),
    },
  ])
}

export function serializeGraph(nodes: SchemaNode[]) {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes })
    .replaceAll('<', '\\u003c')
}
