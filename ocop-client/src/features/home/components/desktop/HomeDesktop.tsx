import { useHomeCollections } from '../../hooks/useHomeCollections'
import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'
import { useHomeStories } from '../../hooks/useHomeStories'
import { HomeRegionShowcase } from '../shared/HomeRegionShowcase'
import { HomeRelatedProducts } from '../shared/HomeRelatedProducts'
import { HomeSeasonalCollections } from '../shared/HomeSeasonalCollections'
import { HomeStoriesShowcase } from '../shared/HomeStoriesShowcase'
import { HomeHeroBento } from './HomeHeroBento'
import { HomeHotShowcase } from './HomeHotShowcase'
import { HomeRecommendedGrid } from './HomeRecommendedGrid'

// Giao diện Trang chủ Desktop: xen kẽ bố cục rõ nhịp (Hero Bento -> 3 Miền -> Hot Shelf -> Gợi ý Grid -> Bộ sưu tập -> Carousel 3 Miền -> Đánh giá cao -> Tạp chí)
export function HomeDesktop() {
  const {
    hotProducts,
    recommendedProducts,
    isPersonalized,
    recommendationSubtitle,
    regionTabs,
    topRatedTabs,
    isLoading,
  } = useHomeProductTabs()
  const { liveCollections, isLoading: isLoadingCollections } =
    useHomeCollections()
  const { stories, isLoading: isLoadingStories } = useHomeStories()

  return (
    <div className="mx-auto max-w-[1440px] space-y-12 px-4 py-6 lg:px-5">
      <HomeHeroBento
        liveCollections={liveCollections}
        stories={stories}
        isLoadingSpotlights={isLoadingCollections || isLoadingStories}
      />

      <HomeRegionShowcase />

      <HomeHotShowcase products={hotProducts} isLoading={isLoading} />

      <HomeRecommendedGrid
        title={isPersonalized ? 'Gợi ý dành riêng cho bạn' : 'Gợi ý cho bạn'}
        subtitle={recommendationSubtitle}
        products={recommendedProducts}
        isLoading={isLoading}
      />

      <HomeSeasonalCollections
        collections={liveCollections}
        isLoading={isLoadingCollections}
      />

      <HomeRelatedProducts
        title="Đặc sản theo 3 Miền"
        tabs={regionTabs}
        isLoading={isLoading}
        viewMoreTo="/products"
      />

      <HomeRelatedProducts
        title="Đặc sản được đánh giá cao"
        tabs={topRatedTabs}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=rating"
      />

      <HomeStoriesShowcase stories={stories} isLoading={isLoadingStories} />
    </div>
  )
}
