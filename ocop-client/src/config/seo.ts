import { BRAND } from './brand.ts'
import type { SeoPage } from '../types/seo.types.ts'

export const defaultImage = '/images/seo/og-default.png'
export const hiddenPage: SeoPage = {
  title: BRAND.name,
  path: '',
  description: '',
  noindex: true,
}

export const staticPages: Record<string, SeoPage> = {
  '/': {
    path: '/',
    title: BRAND.name + ' | Đặc sản Việt Nam từ các hợp tác xã',
    description: 'Khám phá đặc sản OCOP ba miền, so sánh giá sỉ theo số lượng và tìm hiểu nguồn gốc từng lô hàng từ các hợp tác xã Việt Nam.',
  },
  '/products': {
    path: '/products',
    title: 'Sản phẩm OCOP Việt Nam và giá sỉ | ' + BRAND.name,
    description: 'Tìm đặc sản theo vùng miền và hạng sao OCOP. Xem thông tin hợp tác xã, giá theo số lượng và mức đặt hàng tối thiểu.',
  },
  '/stories': {
    path: '/stories',
    title: 'Câu chuyện đặc sản vùng miền | ' + BRAND.name,
    description: 'Gặp gỡ những người làm ra đặc sản OCOP và khám phá cách các hợp tác xã lưu giữ hương vị quê hương.',
  },
}

export const detailRoute = /^\/(products|cooperatives|stories|collections)\/([^/]+)$/

// Các bộ lọc trong URL tạo kết quả riêng. Chỉ bỏ tham số đo lường khi chọn canonical.
export function routeSeo(url: URL): SeoPage | null {
  const path = url.pathname.replace(/\/+$/, '') || '/'
  if (detailRoute.test(path)) return null
  const page = staticPages[path]
  if (!page) return hiddenPage
  if (path === '/') return page
  for (const [key, value] of url.searchParams) {
    if (value && !/^(utm_.*|ref|gclid|fbclid)$/i.test(key)) {
      return { ...page, noindex: true }
    }
  }
  return page
}
