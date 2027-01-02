import { useId, useState } from 'react'

import { useCatalogPagination } from '../../../hooks/public/useCatalogPagination'
import { useProductFilters } from '../../../hooks/public/useProductFilters'
import { usePublicProductsCatalog } from '../../../hooks/public/usePublicProductsCatalog'
import {
  ActiveFilterChips,
  CatalogProductGrid,
  ProductFiltersHeader,
  ProductFiltersSidebar,
} from '../shared/product-filters'

const PRODUCTS_PER_PAGE = 20

// Giao diện trang danh sách sản phẩm OCOP (Desktop): tách bạch 3 layer — Toolbar trên, Sidebar lọc trái, Lưới sản phẩm phải (tối đa 20 SP/trang)
export function ProductsCatalogDesktop() {
  const uid = useId()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { products, isLoading: isFetchingCatalog } = usePublicProductsCatalog()

  const {
    macroRegion,
    maxPrice,
    priceStep,
    selectedRegions,
    selectedStars,
    priceRange,
    minRating,
    sort,
    filteredProducts,
    macroRegionOptions,
    regionOptions,
    starOptions,
    priceBuckets,
    maxBucket,
    chips,
    setMacroRegion,
    setPriceRange,
    setMinRating,
    setSort,
    toggleRegion,
    toggleStar,
    clearAll,
  } = useProductFilters(products)

  const { paginatedItems, currentPage, totalPages, isLoading, onPageChange } =
    useCatalogPagination(filteredProducts, PRODUCTS_PER_PAGE)

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 lg:px-5">
      <section className="@container w-full space-y-4">
        {/* Layer 1: Thanh điều khiển trên cùng (Chip bộ lọc đang chọn + Sắp xếp) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <ActiveFilterChips chips={chips} onClearAll={clearAll} />
          </div>

          <ProductFiltersHeader
            activeFilterCount={chips.length}
            mobileOpen={mobileOpen}
            sort={sort}
            onToggleMobileFilters={() => setMobileOpen((prev) => !prev)}
            onSortChange={setSort}
          />
        </div>

        {/* Layer 2 & 3: Cột bộ lọc bên trái + Lưới hiển thị sản phẩm thuần bên phải */}
        <div className="grid grid-cols-1 items-start gap-8 @[860px]:grid-cols-[240px_minmax(0,1fr)]">
          <ProductFiltersSidebar
            uid={uid}
            mobileOpen={mobileOpen}
            macroRegion={macroRegion}
            macroRegionOptions={macroRegionOptions}
            onSelectMacroRegion={setMacroRegion}
            regionOptions={regionOptions}
            selectedRegions={selectedRegions}
            onToggleRegion={toggleRegion}
            starOptions={starOptions}
            selectedStars={selectedStars}
            onToggleStar={toggleStar}
            priceBuckets={priceBuckets}
            maxBucket={maxBucket}
            maxPrice={maxPrice}
            priceStep={priceStep}
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            minRating={minRating}
            onMinRatingChange={setMinRating}
          />

          <div className="min-w-0">
            <CatalogProductGrid
              products={paginatedItems}
              isLoading={isFetchingCatalog || isLoading}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              onClearAll={clearAll}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
