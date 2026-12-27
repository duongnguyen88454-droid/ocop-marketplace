import { useId, useState } from 'react'

import { useCatalogPagination } from '../../../hooks/public/useCatalogPagination'
import { useProductFilters } from '../../../hooks/public/useProductFilters'
import { usePublicProductsCatalog } from '../../../hooks/public/usePublicProductsCatalog'
import {
  ActiveFilterChips,
  CatalogProductGrid,
} from '../shared/product-filters'
import { ProductsMobileFilterDrawer } from './ProductsMobileFilterDrawer'
import { ProductsMobileToolbar } from './ProductsMobileToolbar'

const PRODUCTS_PER_PAGE = 20

// Giao diện trang danh sách sản phẩm OCOP dành riêng cho Mobile (/products)
export function ProductsCatalogMobile() {
  const uid = useId()
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const { products, isLoading: isFetchingCatalog } = usePublicProductsCatalog()

  const {
    keyword,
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
    setKeyword,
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
    <div className="mx-auto w-full max-w-lg px-3 py-3">
      <section className="@container w-full space-y-3.5">
        <ProductsMobileToolbar
          keyword={keyword}
          totalCount={filteredProducts.length}
          activeFilterCount={chips.length}
          filterDrawerOpen={filterDrawerOpen}
          sort={sort}
          onKeywordChange={setKeyword}
          onOpenFilters={() => setFilterDrawerOpen(true)}
          onSortChange={setSort}
        />

        {chips.length > 0 && (
          <ActiveFilterChips chips={chips} onClearAll={clearAll} />
        )}

        <CatalogProductGrid
          products={paginatedItems}
          isLoading={isFetchingCatalog || isLoading}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          onClearAll={clearAll}
        />
      </section>

      <ProductsMobileFilterDrawer
        open={filterDrawerOpen}
        onOpenChange={setFilterDrawerOpen}
        filteredCount={filteredProducts.length}
        onClearAll={clearAll}
        uid={uid}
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
    </div>
  )
}

