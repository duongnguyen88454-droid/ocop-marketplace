import { detailRoute } from '../../config/seo.ts'
import { collectionSeo, cooperativeSeo, productSeo, storySeo } from './detailSeo.ts'

// Chỉ chuyển tiếp các route công khai, không gửi cookie, token hoặc tham số của khách.
export function detailPath(path: string) {
  const match = detailRoute.exec(path.replace(/\/+$/, ''))
  if (!match) return null
  const [, section, key] = match
  if (section === 'products' || section === 'cooperatives') {
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(key)) return null
  } else if (!/^[a-z0-9_-]+$/i.test(key) || (section === 'stories' && key === 'manage')) return null
  return '/' + section + '/' + key
}

export async function loadDetail(base: string, path: string) {
  const response = await fetch(base + path, {
    redirect: 'manual',
    signal: AbortSignal.timeout(4500),
  })
  if (response.status === 404 || response.status === 400) return null
  if (!response.ok) throw new Error('Không tải được dữ liệu công khai')
  const data = await response.json()
  switch (path.split('/')[1]) {
    case 'products': return productSeo(data as Parameters<typeof productSeo>[0])
    case 'cooperatives': return cooperativeSeo(data as Parameters<typeof cooperativeSeo>[0])
    case 'stories': return storySeo(data as Parameters<typeof storySeo>[0])
    case 'collections': return collectionSeo(data as Parameters<typeof collectionSeo>[0])
    default: return null
  }
}
