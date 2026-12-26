import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'
import { HomeHeroCarousel } from '../shared/HomeHeroCarousel'
import { HomeRelatedProducts } from '../shared/HomeRelatedProducts'

// Giao diện Trang chủ dành riêng cho thiết bị Laptop / Desktop
// Gọi useHomeProductTabs() 1 lần duy nhất rồi truyền xuống 3 khối (tránh bắn trùng 3 API)
export function HomeDesktop() {
  const { tabs, isLoading } = useHomeProductTabs()

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-5 lg:px-5">
      <HomeHeroCarousel />
      <HomeRelatedProducts
        title="Sản phẩm đang hot"
        tabs={tabs}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=best_selling"
      />
      <HomeRelatedProducts
        title="Đặc sản theo vùng miền"
        tabs={tabs}
        isLoading={isLoading}
        viewMoreTo="/products"
      />
      <HomeRelatedProducts
        title="Ưu đãi & Giảm giá sỉ"
        tabs={tabs}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=price_asc"
      />
    </div>
  )
}
