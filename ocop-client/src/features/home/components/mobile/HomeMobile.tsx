import { useHomeCollections } from '../../hooks/useHomeCollections'
import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'
import { useHomeStories } from '../../hooks/useHomeStories'
import { HomeRegionShowcase } from '../shared/HomeRegionShowcase'
import { HomeSeasonalCollections } from '../shared/HomeSeasonalCollections'
import { HomeStoriesShowcase } from '../shared/HomeStoriesShowcase'
import { HomeMobileHero } from './HomeMobileHero'
import { HomeMobileProductSection } from './HomeMobileProductSection'
import { HomeMobileQuickBar } from './HomeMobileQuickBar'

// Giao diện Trang chủ dành riêng cho thiết bị Điện thoại (Mobile)
export function HomeMobile() {
  const {
    tabs,
    recommendedProducts,
    isPersonalized,
    topRatedProducts,
    isLoading,
  } = useHomeProductTabs()
  const { liveCollections, isLoading: isLoadingCollections } =
    useHomeCollections()
  const { stories, isLoading: isLoadingStories } = useHomeStories()
  const bestSellers = tabs[0]?.products ?? []

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 px-3 py-3">
      <HomeMobileQuickBar />
      <HomeMobileHero liveCollections={liveCollections} />
      <HomeRegionShowcase />

      <HomeMobileProductSection
        title="Sản phẩm đang hot"
        products={bestSellers}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=best_selling"
        layout="carousel"
      />

      <HomeMobileProductSection
        title={isPersonalized ? 'Gợi ý dành riêng cho bạn' : 'Gợi ý cho bạn'}
        products={recommendedProducts}
        isLoading={isLoading}
        viewMoreTo="/products"
        layout="carousel"
      />

      <HomeSeasonalCollections
        collections={liveCollections}
        isLoading={isLoadingCollections}
      />

      <HomeMobileProductSection
        title="Đặc sản được đánh giá cao"
        products={topRatedProducts}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=rating"
        layout="grid"
        maxItems={4}
      />

      <HomeStoriesShowcase stories={stories} isLoading={isLoadingStories} />
    </div>
  )
}
