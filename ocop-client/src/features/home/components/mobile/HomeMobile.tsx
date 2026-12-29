import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'
import { HomeRegionShowcase } from '../shared/HomeRegionShowcase'
import { HomeStoriesShowcase } from '../shared/HomeStoriesShowcase'
import { HomeMobileHero } from './HomeMobileHero'
import { HomeMobileProductSection } from './HomeMobileProductSection'
import { HomeMobileQuickBar } from './HomeMobileQuickBar'

// Giao diện Trang chủ dành riêng cho thiết bị Điện thoại (Mobile)
export function HomeMobile() {
  const { tabs, isLoading } = useHomeProductTabs()
  const products = tabs[0]?.products ?? []

  return (
    <div className="mx-auto w-full max-w-lg space-y-5 px-3 py-3">
      <HomeMobileQuickBar />
      <HomeMobileHero />
      <HomeRegionShowcase />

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

      <HomeStoriesShowcase />
    </div>
  )
}
