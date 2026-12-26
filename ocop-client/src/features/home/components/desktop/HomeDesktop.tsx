import { HomeHeroCarousel } from '../shared/HomeHeroCarousel'
import { HomeRelatedProducts } from '../shared/HomeRelatedProducts'

// Giao diện Trang chủ dành riêng cho thiết bị Laptop / Desktop
export function HomeDesktop() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-5 lg:px-5">
      <HomeHeroCarousel />
      <HomeRelatedProducts
        title="Sản phẩm đang hot"
        viewMoreTo="/products?sortBy=best_selling"
      />
      <HomeRelatedProducts
        title="Đặc sản theo vùng miền"
        viewMoreTo="/products"
      />
      <HomeRelatedProducts
        title="Ưu đãi & Giảm giá sỉ"
        viewMoreTo="/products?sortBy=price_asc"
      />
    </div>
  )
}
