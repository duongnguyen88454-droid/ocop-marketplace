import { useCallback, useMemo } from 'react'

import type {
  ProductSortOption,
  PublicProductCard,
} from '@/features/products/types/publicProduct.types'

interface FilterFacetsInput {
  products: PublicProductCard[]
  keyword: string
  isPerishable: boolean | null
  selectedRegions: string[]
  selectedStars: number[]
  priceRange: [number, number]
  minRating: number
  sort: ProductSortOption
  maxPrice: number
}

// Hook nhỏ chuyên lọc, sắp xếp danh sách sản phẩm và tính số đếm từng nhóm (Tỉnh, Sao OCOP, biểu đồ giá)
export function useProductFilterFacets({
  products,
  keyword,
  isPerishable,
  selectedRegions,
  selectedStars,
  priceRange,
  minRating,
  sort,
  maxPrice,
}: FilterFacetsInput) {
  const matchesFilter = useCallback(
    (product: PublicProductCard, skip?: 'region' | 'star') => {
      if (keyword) {
        const q = keyword.toLowerCase()
        const matchText =
          product.name.toLowerCase().includes(q) ||
          product.cooperativeName.toLowerCase().includes(q)
        if (!matchText) return false
      }

      if (isPerishable !== null && product.isPerishable !== isPerishable) {
        return false
      }

      return (
        (skip === 'region' ||
          selectedRegions.length === 0 ||
          selectedRegions.includes(product.provinceCode)) &&
        (skip === 'star' ||
          selectedStars.length === 0 ||
          selectedStars.includes(product.ocopStar)) &&
        product.minUnitPrice >= priceRange[0] &&
        product.minUnitPrice <= priceRange[1] &&
        product.ratingAvg >= minRating
      )
    },
    [
      isPerishable,
      keyword,
      minRating,
      priceRange,
      selectedRegions,
      selectedStars,
    ],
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

  return {
    filteredProducts,
    regionOptions,
    starOptions,
    priceBuckets,
    maxBucket,
  }
}

