import type { SeoPage } from '../../types/seo.types.ts'
import { metadata } from './metadata.ts'

// Mọi giá trị do HTX hoặc tác giả nhập phải được escape khi ghép vào HTML.
function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function renderHead(page: SeoPage, origin: string) {
  const { title, names, properties, canonical, json } = metadata(page, origin)
  const tags = [`<title data-ocop-seo>${escapeHtml(title)}</title>`]
  for (const [name, value] of Object.entries(names)) {
    tags.push(`<meta data-ocop-seo name="${name}" content="${escapeHtml(value)}">`)
  }
  for (const [property, value] of Object.entries(properties)) {
    tags.push(`<meta data-ocop-seo property="${property}" content="${escapeHtml(value)}">`)
  }
  if (canonical) tags.push(`<link data-ocop-seo rel="canonical" href="${escapeHtml(canonical)}">`)
  if (json) tags.push(`<script data-ocop-seo type="application/ld+json">${json}</script>`)
  return tags.join('\n')
}
