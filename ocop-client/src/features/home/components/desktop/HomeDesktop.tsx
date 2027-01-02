import { useHomeCollections } from '../../hooks/useHomeCollections'
import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'
import { useHomeStories } from '../../hooks/useHomeStories'
import { HomeRegionShowcase } from '../shared/HomeRegionShowcase'
import { HomeRelatedProducts } from '../shared/HomeRelatedProducts'
import { HomeSeasonalCollections } from '../shared/HomeSeasonalCollections'
import { HomeStoriesShowcase } from '../shared/HomeStoriesShowcase'
import { HomeHeroBento } from './HomeHeroBento'

// Giao diện Trang chủ dành riêng cho thiết bị Laptop / Desktop
// Gọi mỗi API công khai đúng 1 lần rồi truyền xuống các khối (không gọi trùng)
export function HomeDesktop() {
  const {
    tabs,
    recommendedTabs,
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

      <HomeRelatedProducts
        title="Sản phẩm đang hot"
        tabs={tabs}
        isLoading={isLoading}
        viewMoreTo="/products?sortBy=best_selling"
      />

      <div className="space-y-1.5">
        <HomeRelatedProducts
          title={isPersonalized ? 'Gợi ý dành riêng cho bạn' : 'Gợi ý cho bạn'}
          tabs={recommendedTabs}
          isLoading={isLoading}
          viewMoreTo="/products"
        />
        <p className="text-xs text-muted-foreground">
          {recommendationSubtitle}
        </p>
      </div>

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
