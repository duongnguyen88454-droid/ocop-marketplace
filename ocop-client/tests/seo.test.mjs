import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import { routeSeo, staticPages, defaultImage } from '../src/config/seo.ts'
import { detailPath } from '../src/utils/seo/loadDetail.ts'
import { metadata, publicImage } from '../src/utils/seo/metadata.ts'
import { renderHead } from '../src/utils/seo/renderHead.ts'
import { serializeGraph } from '../src/utils/seo/structuredData.ts'

const site = 'https://ocop.example'
const forRoute = (path) => metadata(routeSeo(new URL(path, site)), site)

test('Các trang chính có mô tả, ảnh và URL tuyệt đối nhất quán', () => {
  for (const path of Object.keys(staticPages)) {
    const { canonical, names, properties, json } = forRoute(path + '?utm_source=abc&ref=test')
    assert.equal(canonical, site + path)
    assert.ok(names.description)
    assert.equal(properties['og:url'], canonical)
    assert.equal(properties['og:image'], site + defaultImage)
    assert.equal(JSON.parse(json)['@graph'][0].url, canonical)
  }
})

test('Trang riêng tư và bộ lọc không khai báo canonical trỏ về danh mục', () => {
  for (const path of ['/login', '/cart', '/orders', '/admin', '/products?q=abc', '/stories?region=bac']) {
    const { canonical, names, json } = forRoute(path)
    assert.match(names.robots, /noindex/)
    assert.equal(canonical, undefined)
    assert.equal(json, undefined)
  }
})

test('Chỉ chuyển tiếp URL chi tiết hợp lệ cho API công khai', () => {
  for (const path of ['/products/' + randomUUID(), '/cooperatives/' + randomUUID(), '/stories/tra', '/collections/tet']) {
    assert.equal(detailPath(path + '/'), path)
    assert.equal(routeSeo(new URL(path, site)), null)
  }
  for (const path of ['/stories/manage', '/products/test', '/stories/%2F', '/collections/..', '/admin/users']) {
    assert.equal(detailPath(path), null)
  }
})

test('Ký tự do người dùng nhập không thể đóng thẻ trong HTML và JSON-LD', () => {
  const text = '"><script>alert(1)</script>'
  const html = renderHead({ ...staticPages['/'], title: text, description: text }, site)
  assert.equal(html.includes(text), false)
  assert.match(html, /&quot;&gt;&lt;script&gt;/)
  const json = serializeGraph([{ name: text }])
  assert.equal(json.includes('</script>'), false)
  assert.equal(JSON.parse(json)['@graph'][0].name, text)
  assert.equal(publicImage('javascript:alert(1)', site), site + defaultImage)
})
