import * as React from 'react'
import { SlidersHorizontalIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

import {
  ActiveFilterChips,
  type ActiveFilterChip,
} from './ActiveFilterChips'
import { ProductFilterControls } from './ProductFilterControls'
import type {
  CatalogProduct,
  ProductFiltersSidebarProps,
  ProductSortOption,
} from './types'

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: 'featured', label: 'Nổi bật nhất' },
  { value: 'price-asc', label: 'Giá: thấp đến cao' },
  { value: 'price-desc', label: 'Giá: cao đến thấp' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
]

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Khối lọc sản phẩm có Sidebar bên trái và lưới sản phẩm bên phải (dựa trên @reactframe/product-filters-sidebar)
export function ProductFiltersSidebar({
  title = 'Tất cả sản phẩm',
  products,
  className,
}: ProductFiltersSidebarProps) {
  const reduce = !!useReducedMotion()
  const uid = React.useId()

  const maxPrice = React.useMemo(() => {
    if (products.length === 0) return 500000
    const highest = Math.max(...products.map((item) => item.price))
    return Math.ceil(highest / 50000) * 50000
  }, [products])

  const priceStep = Math.max(10000, Math.round(maxPrice / 40 / 10000) * 10000)

  const [selectedRegions, setSelectedRegions] = React.useState<string[]>([])
  const [selectedStars, setSelectedStars] = React.useState<number[]>([])
  const [priceRange, setPriceRange] = React.useState<[number, number]>([
    0,
    maxPrice,
  ])
  const [minRating, setMinRating] = React.useState(0)
  const [sort, setSort] = React.useState<ProductSortOption>('featured')
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const matchesFilter = React.useCallback(
    (product: CatalogProduct, skip?: 'region' | 'star') =>
      (skip === 'region' ||
        selectedRegions.length === 0 ||
        selectedRegions.includes(product.region)) &&
      (skip === 'star' ||
        selectedStars.length === 0 ||
        (product.ocopStar !== undefined &&
          selectedStars.includes(product.ocopStar))) &&
      product.price >= priceRange[0] &&
      product.price <= priceRange[1] &&
      product.rating >= minRating,
    [minRating, priceRange, selectedRegions, selectedStars],
  )

  const filteredProducts = React.useMemo(() => {
    const list = products.filter((item) => matchesFilter(item))
    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price)
    }
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating)
    return list
  }, [matchesFilter, products, sort])

  const regionOptions = React.useMemo(() => {
    const regions = Array.from(new Set(products.map((item) => item.region)))
    return regions.map((label) => ({
      label,
      count: products.filter(
        (item) => item.region === label && matchesFilter(item, 'region'),
      ).length,
    }))
  }, [matchesFilter, products])

  const starOptions = React.useMemo(() => {
    const stars = Array.from(
      new Set(
        products
          .map((item) => item.ocopStar)
          .filter((star): star is number => star !== undefined),
      ),
    ).sort((a, b) => b - a)

    return stars.map((star) => ({
      star,
      count: products.filter(
        (item) => item.ocopStar === star && matchesFilter(item, 'star'),
      ).length,
    }))
  }, [matchesFilter, products])

  const priceBuckets = React.useMemo(
    () =>
      Array.from({ length: 10 }, (_, index) => {
        const start = (index * maxPrice) / 10
        const end = ((index + 1) * maxPrice) / 10 + (index === 9 ? 1 : 0)
        return products.filter(
          (item) => item.price >= start && item.price < end,
        ).length
      }),
    [maxPrice, products],
  )
  const maxBucket = Math.max(...priceBuckets, 1)

  const clearAll = () => {
    setSelectedRegions([])
    setSelectedStars([])
    setPriceRange([0, maxPrice])
    setMinRating(0)
  }

  const toggleRegion = (region: string) =>
    setSelectedRegions((prev) =>
      prev.includes(region)
        ? prev.filter((item) => item !== region)
        : [...prev, region],
    )

  const toggleStar = (star: number) =>
    setSelectedStars((prev) =>
      prev.includes(star)
        ? prev.filter((item) => item !== star)
        : [...prev, star],
    )

  const chips: ActiveFilterChip[] = [
    ...selectedRegions.map((region) => ({
      key: `region-${region}`,
      label: region,
      onRemove: () => toggleRegion(region),
    })),
    ...selectedStars.map((star) => ({
      key: `star-${star}`,
      label: `OCOP ${star} sao`,
      onRemove: () => toggleStar(star),
    })),
    ...(priceRange[0] > 0 || priceRange[1] < maxPrice
      ? [
          {
            key: 'price',
            label: `${formatPriceVnd(priceRange[0])} – ${formatPriceVnd(priceRange[1])}`,
            onRemove: () => setPriceRange([0, maxPrice]),
          },
        ]
      : []),
    ...(minRating > 0
      ? [
          {
            key: 'rating',
            label: `Từ ${minRating} sao`,
            onRemove: () => setMinRating(0),
          },
        ]
      : []),
  ]

  const currentSortLabel =
    SORT_OPTIONS.find((item) => item.value === sort)?.label ?? 'Nổi bật nhất'

  const sortSelectItems = SORT_OPTIONS.map((option) => (
    <SelectItem key={option.value} value={option.value}>
      {option.label}
    </SelectItem>
  ))

  const productGridItems = filteredProducts.map((product, index) => {
    const titleNode = product.to ? (
      <Link
        to={product.to}
        className="line-clamp-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
      >
        {product.title}
      </Link>
    ) : (
      <p className="line-clamp-2 text-sm font-medium text-foreground">
        {product.title}
      </p>
    )

    return (
      <motion.li
        key={product.id}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: reduce ? 0 : Math.min(index, 8) * 0.03 }}
        className="min-w-0"
      >
        <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
          {product.image && (
            <img
              src={product.image}
              alt={product.title}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          )}
          {product.ocopStar && (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-xs">
              OCOP {product.ocopStar} sao
            </span>
          )}
        </div>

        <div className="mt-2.5 flex flex-col gap-1">
          {titleNode}

          <div className="flex items-baseline justify-between gap-2">
            {product.weightKg !== undefined ? (
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                {product.weightKg} kg
              </span>
            ) : (
              <span />
            )}

            <span className="text-sm font-bold text-primary tabular-nums">
              {formatPriceVnd(product.price)}
            </span>
          </div>

          {product.metaText && (
            <p className="truncate text-xs text-muted-foreground">
              {product.metaText}
            </p>
          )}
        </div>
      </motion.li>
    )
  })

  return (
    <section className={cn('@container w-full', className)}>
      <style>{`.pf-range::-webkit-slider-thumb{pointer-events:auto;-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:999px;background:var(--primary);border:3px solid var(--card);box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:grab}.pf-range::-moz-range-thumb{pointer-events:auto;width:12px;height:12px;border-radius:999px;background:var(--primary);border:3px solid var(--card);cursor:grab}.pf-range::-webkit-slider-runnable-track{background:transparent}`}</style>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h2>
          <p
            className="mt-1 text-xs text-muted-foreground tabular-nums sm:text-sm"
            aria-live="polite"
          >
            Hiển thị {filteredProducts.length} / {products.length} sản phẩm
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted @[860px]:hidden"
          >
            <SlidersHorizontalIcon className="size-3.5" />
            <span>
              Bộ lọc{chips.length > 0 ? ` (${chips.length})` : ''}
            </span>
          </button>

          <Select
            value={sort}
            items={SORT_OPTIONS}
            onValueChange={(next) => {
              if (typeof next === 'string') {
                setSort(next as ProductSortOption)
              }
            }}
          >
            <SelectTrigger
              aria-label="Sắp xếp sản phẩm"
              className="w-44 bg-card data-[size=default]:h-9"
            >
              <SelectValue placeholder="Sắp xếp">{currentSortLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent align="end" alignItemWithTrigger={false}>
              <SelectGroup>{sortSelectItems}</SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 @[860px]:grid-cols-[240px_minmax(0,1fr)]">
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
          <ActiveFilterChips chips={chips} onClearAll={clearAll} />

          {filteredProducts.length > 0 ? (
            <ul className="grid list-none grid-cols-2 gap-x-4 gap-y-6 @[1000px]:grid-cols-3">
              {productGridItems}
            </ul>
          ) : (
            <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
              <p className="text-sm font-medium text-foreground">
                Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-3 inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Xóa toàn bộ bộ lọc
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

