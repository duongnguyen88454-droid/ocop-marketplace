import type { SeoBindings } from '../src/types/seo.types'

export const onRequest: PagesFunction<SeoBindings> = async ({ request, env, waitUntil }) => {
  const url = new URL(request.url)
  const page = url.searchParams.get('page')
  if (page !== null && !/^[1-9]\d{0,4}$/.test(page)) return new Response(null, { status: 400 })
  url.search = page ? '?page=' + page : ''
  const key = new Request(url.toString())
  const cache = caches.default
  const hit = await cache.match(key)
  if (hit) return hit
  try {
    const base = env.VITE_API_BASE_URL.replace(/\/+$/, '')
    const source = await fetch(base + '/seo/sitemap.xml' + url.search, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    })
    if (source.status === 404) return new Response(null, { status: 404 })
    if (source.ok && source.headers.get('content-type')?.includes('application/xml')) {
      const xml = new Response(source.body, {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      })
      waitUntil(cache.put(key, xml.clone()))
      return xml
    }
  } catch {
    // Không thay sitemap bằng HTML ứng dụng khi Render đang ngủ.
  }
  return new Response(null, { status: 503, headers: { 'Retry-After': '60' } })
}
