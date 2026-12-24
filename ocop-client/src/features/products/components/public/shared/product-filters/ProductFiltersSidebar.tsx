import { useId, useState } from 'react'

import { useProductFilters } from '@/hooks'
import { cn } from '@/lib/utils'

import { ActiveFilterChips } from './ActiveFilterChips'
import { CatalogProductGrid } from './CatalogProductGrid'
import { ProductFilterControls } from './ProductFilterControls'
import { ProductFiltersHeader } from './ProductFiltersHeader'
import type { ProductFiltersSidebarProps } from '../../../../types/publicProduct.types'

// Khối lọc sản phẩm có Sidebar bên trái và lưới sản phẩm bên phải (file điều phối chính)
export function ProductFiltersSidebar({
  products,
  className,
}: ProductFiltersSidebarProps) {
  const uid = useId()
  const [mobileOpen, setMobileOpen] = useState(false)
  const {
    maxPrice,
    priceStep,
    selectedRegions,
    selectedStars,
    priceRange,
    minRating,
    sort,
    filteredProducts,
    regionOptions,
    starOptions,
    priceBuckets,
    maxBucket,
    chips,
    setPriceRange,
    setMinRating,
    setSort,
    toggleRegion,
    toggleStar,
    clearAll,
  } = useProductFilters(products)

  return (
    <section className={cn('@container w-full', className)}>
      <style>{`.pf-range::-webkit-slider-thumb{pointer-events:auto;-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:999px;background:var(--primary);border:3px solid var(--card);box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:grab}.pf-range::-moz-range-thumb{pointer-events:auto;width:12px;height:12px;border-radius:999px;background:var(--primary);border:3px solid var(--card);cursor:grab}.pf-range::-webkit-slider-runnable-track{background:transparent}`}</style>

      <div className="grid grid-cols-1 gap-8 @[860px]:grid-cols-[240px_minmax(0,1fr)]">
        <aside
          aria-label="Bộ lọc sản phẩm"
          className={cn(
            mobileOpen ? 'block' : 'hidden',
            'rounded-xl border border-border bg-card px-4 @[860px]:block @[860px]:rounded-none @[860px]:border-0 @[860px]:bg-transparent @[860px]:px-0',
          )}
        >
          <ProductFilterControls
            uid={uid}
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
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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

          <CatalogProductGrid
            products={filteredProducts}
            onClearAll={clearAll}
          />
        </div>
      </div>
    </section>
  )
}
