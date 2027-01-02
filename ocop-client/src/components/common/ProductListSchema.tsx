import { serializeGraph } from '@/utils/seo/structuredData'

// Chỉ đánh dấu những sản phẩm người dùng nhìn thấy trên trang hiện tại.
export function ProductListSchema({ products }: { products: { id: string; name: string }[] }) {
  const origin = import.meta.env.VITE_SITE_URL || window.location.origin
  const list = products.map((product, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: product.name,
    url: new URL('/products/' + encodeURIComponent(product.id), origin).href,
  }))
  const json = serializeGraph([{ '@type': 'ItemList', itemListElement: list }])
  return <script type="application/ld+json">{json}</script>
}
