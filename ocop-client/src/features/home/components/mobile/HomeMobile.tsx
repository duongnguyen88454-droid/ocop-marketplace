import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'
import { HomeMobileHero } from './HomeMobileHero'
import { HomeMobileProductSection } from './HomeMobileProductSection'
import { HomeMobileQuickBar } from './HomeMobileQuickBar'

// Giao diện Trang chủ dành riêng cho thiết bị Điện thoại (Mobile)
// Gọi useHomeProductTabs() 1 lần duy nhất rồi truyền xuống 3 khối (tránh bắn trùng 3 API)
export function HomeMobile() {
  const { tabs, isLoading } = useHomeProductTabs()
  const products = tabs[0]?.products ?? []

  return (
    <div className="mx-auto w-full max-w-lg space-y-5 px-3 py-3">
      <HomeMobileQuickBar />
      <HomeMobileHero />

      <HomeMobileProductSection
        title="Sản phẩm đang hot"
        products={products}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=best_selling"
        layout="carousel"
      />

      <HomeMobileProductSection
        title="Đặc sản theo vùng miền"
        products={products}
        isLoading={isLoading}
        viewMoreTo="/products"
        layout="grid"
        maxItems={4}
      />

      <HomeMobileProductSection
        title="Ưu đãi & Giảm giá sỉ"
        products={products}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=price_asc"
        layout="carousel"
      />
    </div>
  )
}
