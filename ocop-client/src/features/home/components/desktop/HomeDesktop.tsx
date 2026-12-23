import { HomeHeroCarousel } from '../shared/HomeHeroCarousel'
import { HomeRelatedProducts } from '../shared/HomeRelatedProducts'

// Giao diện Trang chủ dành riêng cho thiết bị Laptop / Desktop
export function HomeDesktop() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-6 py-6 lg:px-8">
      <HomeHeroCarousel />
      <HomeRelatedProducts />
    </div>
  )
}
