import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'
import { HomeHeroCarousel } from '../shared/HomeHeroCarousel'
import { HomeRegionShowcase } from '../shared/HomeRegionShowcase'
import { HomeRelatedProducts } from '../shared/HomeRelatedProducts'
import { HomeStoriesShowcase } from '../shared/HomeStoriesShowcase'

// Giao diện Trang chủ dành riêng cho thiết bị Laptop / Desktop
// Gọi useHomeProductTabs() 1 lần duy nhất rồi truyền xuống các khối (tránh bắn trùng API)
export function HomeDesktop() {
  const { tabs, regionTabs, isLoading } = useHomeProductTabs()

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-5 lg:px-5">
      <HomeHeroCarousel />
      <HomeRegionShowcase />
      <HomeRelatedProducts
        title="Sản phẩm đang hot"
        tabs={tabs}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=best_selling"
      />
      <HomeRelatedProducts
        title="Đặc sản theo 3 Miền"
        tabs={regionTabs}
        isLoading={isLoading}
        viewMoreTo="/products"
      />
      <HomeRelatedProducts
        title="Ưu đãi & Giảm giá sỉ"
        tabs={tabs}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=price_asc"
      />
      <HomeStoriesShowcase />
    </div>
  )
}
