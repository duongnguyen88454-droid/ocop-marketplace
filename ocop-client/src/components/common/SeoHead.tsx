import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router'
import { routeSeo } from '@/config/seo'
import type { SeoPage } from '@/types/seo.types'
import { renderHead } from '@/utils/seo/renderHead'

export function SeoHead({ page }: { page: SeoPage }) {
  const origin = import.meta.env.VITE_SITE_URL || window.location.origin
  const markup = renderHead(page, origin)

  useLayoutEffect(() => {
    // Dùng cùng bộ thẻ đã escape như Pages Functions. Giữ HTML gốc đến khi có dữ liệu.
    const template = document.createElement('template')
    template.innerHTML = markup
    const nodes = Array.from(template.content.childNodes)
    document.head.querySelectorAll('[data-ocop-seo]').forEach((tag) => tag.remove())
    document.head.append(template.content)
    return () => nodes.forEach((node) => node.remove())
  }, [markup])

  return null
}

export function RouteSeoHead() {
  const { pathname, search } = useLocation()
  const url = new URL(window.location.origin)
  url.pathname = pathname
  url.search = search
  const page = routeSeo(url)
  return page ? <SeoHead page={page} /> : null
}
