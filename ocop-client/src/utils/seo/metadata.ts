import { structuredData } from './structuredData.ts'
import { BRAND } from '../../config/brand.ts'
import { defaultImage } from '../../config/seo.ts'
import type { SeoPage } from '../../types/seo.types.ts'

export function cleanText(text: string, limit = 165) {
  const plain = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  if (plain.length <= limit) return plain
  return plain.slice(0, limit - 1).replace(/\s+\S*$/, '') + '…'
}

export function publicImage(value: string | null | undefined, origin: string) {
  if (value && URL.canParse(value, origin)) {
    const image = new URL(value, origin)
    if (['http:', 'https:'].includes(image.protocol) && !image.username && !image.password) {
      return image.href
    }
  }
  return new URL(defaultImage, origin).href
}

// Cùng một bộ giá trị cho HTML ban đầu và các lần chuyển trang bằng React.
export function metadata(page: SeoPage, origin: string) {
  const canonical = page.noindex ? undefined : new URL(page.path, origin).href
  const image = publicImage(page.image, origin)
  const names: Record<string, string> = {}
  const properties: Record<string, string> = {}
  if (canonical) {
    names.description = page.description
    names['twitter:card'] = 'summary_large_image'
    names['twitter:title'] = page.title
    names['twitter:description'] = page.description
    names['twitter:image'] = image
    properties['og:title'] = page.title
    properties['og:description'] = page.description
    properties['og:type'] = page.article ? 'article' : 'website'
    properties['og:site_name'] = BRAND.name
    properties['og:locale'] = 'vi_VN'
    properties['og:url'] = canonical
    properties['og:image'] = image
  } else {
    names.robots = 'noindex, nofollow'
  }
  const json = canonical ? structuredData(page, canonical, image) : undefined
  return { title: page.title, canonical, names, properties, json }
}
