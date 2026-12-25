import { useCallback, useMemo, useState } from 'react'

import type {
  ActiveFilterChip,
  ProductSortOption,
  PublicProductCard,
} from '@/features/products/types/publicProduct.types'

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Hook quản lý toàn bộ state lọc, khoảng giá, sắp xếp và danh sách chip đang lọc
export function useProductFilters(products: PublicProductCard[]) {
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 500000
    const highest = Math.max(...products.map((item) => item.minUnitPrice))
    return Math.ceil(highest / 50000) * 50000
  }, [products])

  const priceStep = Math.max(10000, Math.round(maxPrice / 40 / 10000) * 10000)

  const [selectedRegions, setSelectedRegions] = useState<string[]>([])
  const [selectedStars, setSelectedStars] = useState<number[]>([])
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice])
  const [minRating, setMinRating] = useState(0)
  const [sort, setSort] = useState<ProductSortOption>('newest')

  const matchesFilter = useCallback(
    (product: PublicProductCard, skip?: 'region' | 'star') =>
      (skip === 'region' ||
        selectedRegions.length === 0 ||
        selectedRegions.includes(product.provinceCode)) &&
      (skip === 'star' ||
        selectedStars.length === 0 ||
        selectedStars.includes(product.ocopStar)) &&
      product.minUnitPrice >= priceRange[0] &&
      product.minUnitPrice <= priceRange[1] &&
      product.ratingAvg >= minRating,
    [minRating, priceRange, selectedRegions, selectedStars],
  )

  const filteredProducts = useMemo(() => {
    const list = products.filter((item) => matchesFilter(item))
    if (sort === 'best_selling') {
      return [...list].sort((a, b) => b.soldCount - a.soldCount)
    }
    if (sort === 'price_asc') {
      return [...list].sort((a, b) => a.minUnitPrice - b.minUnitPrice)
    }
    if (sort === 'price_desc') {
      return [...list].sort((a, b) => b.minUnitPrice - a.minUnitPrice)
    }
    if (sort === 'rating') {
      return [...list].sort((a, b) => b.ratingAvg - a.ratingAvg)
    }
    return list
  }, [matchesFilter, products, sort])

  const regionOptions = useMemo(() => {
    const provinces = Array.from(
      new Set(products.map((item) => item.provinceCode)),
    )
    return provinces.map((label) => ({
      label,
      count: products.filter(
        (item) => item.provinceCode === label && matchesFilter(item, 'region'),
      ).length,
    }))
  }, [matchesFilter, products])

  const starOptions = useMemo(() => {
    const stars = Array.from(
      new Set(products.map((item) => item.ocopStar)),
    ).sort((a, b) => b - a)

    return stars.map((star) => ({
      star,
      count: products.filter(
        (item) => item.ocopStar === star && matchesFilter(item, 'star'),
      ).length,
    }))
  }, [matchesFilter, products])

  const priceBuckets = useMemo(
    () =>
      Array.from({ length: 10 }, (_, index) => {
        const start = (index * maxPrice) / 10
        const end = ((index + 1) * maxPrice) / 10 + (index === 9 ? 1 : 0)
        return products.filter(
          (item) => item.minUnitPrice >= start && item.minUnitPrice < end,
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

  return {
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
  }
}
