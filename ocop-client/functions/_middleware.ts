import type { SeoBindings, SeoPage } from '../src/types/seo.types'
import { hiddenPage, routeSeo } from '../src/config/seo.ts'
import { detailPath, loadDetail } from '../src/utils/seo/loadDetail.ts'
import { renderHead } from '../src/utils/seo/renderHead.ts'

// Cache metadata công khai, không lưu HTML ứng dụng hay phiên người dùng.
async function detail(context: EventContext<SeoBindings, string, unknown>, path: string) {
  const { request, env } = context
  const key = new Request(new URL('/__seo/v1' + path, request.url))
  const cache = caches.default
  const hit = await cache.match(key)
  if (hit) return hit.json<SeoPage>()
  const page = await loadDetail(env.VITE_API_BASE_URL.replace(/\/+$/, ''), path)
  if (page) {
    context.waitUntil(cache.put(key, Response.json(page, {
      headers: { 'Cache-Control': 'public, max-age=120' },
    })))
  }
  return page
}

export const onRequest: PagesFunction<SeoBindings> = async (context) => {
  const { request, env } = context
  const url = new URL(request.url)
  if (!['GET', 'HEAD'].includes(request.method)) return context.next()
  const origin = new URL(env.VITE_SITE_URL || url.origin).origin

  if (url.pathname === '/robots.txt') {
    const rules = await context.next()
    return new Response((await rules.text()).trimEnd() + '\nSitemap: ' + origin + '/sitemap.xml\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
  if (url.pathname === '/sitemap.xml') return context.next()

  const asset = await context.next()
  if (!asset.ok || !asset.headers.get('content-type')?.includes('text/html')) return asset
  let page = routeSeo(url)
  let status = asset.status
  if (!page) {
    try {
      const path = detailPath(url.pathname)
      page = path ? await detail(context, path) : null
      if (!page) {
        page = hiddenPage
        status = 404
      }
    } catch {
      // Render đang khởi động: để React tiếp tục tải, không cache lỗi hay trả 404 giả.
      return asset
    }
  }
  const head = renderHead(page, origin)
  const result = new HTMLRewriter().on('title[data-ocop-seo]', {
    element(element) { element.replace(head, { html: true }) },
  }).transform(asset)
  const headers = new Headers(result.headers)
  headers.delete('etag')
  headers.delete('content-length')
  headers.set('Cache-Control', 'no-store')
  if (page.noindex) headers.set('X-Robots-Tag', 'noindex, nofollow')
  return new Response(result.body, { status, headers })
}
