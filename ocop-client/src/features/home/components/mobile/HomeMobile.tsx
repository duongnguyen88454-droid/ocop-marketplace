import { HomeMobileHero } from './HomeMobileHero'
import { HomeMobileProductSection } from './HomeMobileProductSection'
import { HomeMobileQuickBar } from './HomeMobileQuickBar'

// Giao diện Trang chủ dành riêng cho thiết bị Điện thoại (Mobile)
export function HomeMobile() {
  return (
    <div className="mx-auto w-full max-w-lg space-y-5 px-3 py-3">
      <HomeMobileQuickBar />
      <HomeMobileHero />

      <HomeMobileProductSection
        title="Sản phẩm đang hot"
        viewMoreTo="/products?sortBy=best_selling"
        layout="carousel"
      />

      <HomeMobileProductSection
        title="Đặc sản theo vùng miền"
        viewMoreTo="/products"
        layout="grid"
        maxItems={4}
      />

      <HomeMobileProductSection
        title="Ưu đãi & Giảm giá sỉ"
        viewMoreTo="/products?sortBy=price_asc"
        layout="carousel"
      />
    </div>
  )
}

