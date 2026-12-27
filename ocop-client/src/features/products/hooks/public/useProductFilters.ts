import { useCallback, useMemo, useState } from 'react'

import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'
import type {
  ActiveFilterChip,
  PublicProductCard,
} from '@/features/products/types/publicProduct.types'

import { useProductFilterFacets } from './useProductFilterFacets'
import { useProductFilterParams } from './useProductFilterParams'

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Hook điều phối bộ lọc sản phẩm: ghép URL params + state khoảng giá/đánh giá + danh sách kết quả & chip đang bật
export function useProductFilters(products: PublicProductCard[]) {
  // Tính trần giá và bước nhảy cho thanh trượt khoảng giá
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 500000
    const highest = Math.max(...products.map((item) => item.minUnitPrice))
    return Math.ceil(highest / 50000) * 50000
  }, [products])

  const priceStep = Math.max(10000, Math.round(maxPrice / 40 / 10000) * 10000)

  // Đọc/ghi các bộ lọc chính trên URL (?keyword, ?ocopStar, ?provinceCode, ?isPerishable, ?sortBy)
  const {
    keyword,
    isPerishable,
    macroRegion,
    sort,
    selectedRegions,
    selectedStars,
    setKeyword,
    setIsPerishable,
    setMacroRegion,
    setSort,
    toggleRegion,
    toggleStar,
    clearUrlFilters,
  } = useProductFilterParams()

  // State cục bộ cho khoảng giá & đánh giá tối thiểu (kéo mượt, không spam URL)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice])
  const [minRating, setMinRating] = useState(0)

  // Lọc sản phẩm + tính số lượng từng mục trong sidebar
  const {
    filteredProducts,
    macroRegionOptions,
    regionOptions,
    starOptions,
    priceBuckets,
    maxBucket,
  } = useProductFilterFacets({
    products,
    keyword,
    isPerishable,
    macroRegion,
    selectedRegions,
    selectedStars,
    priceRange,
    minRating,
    sort,
    maxPrice,
  })

  const clearAll = useCallback(() => {
    clearUrlFilters()
    setPriceRange([0, maxPrice])
    setMinRating(0)
  }, [clearUrlFilters, maxPrice])

  // Danh sách chip hiển thị các bộ lọc đang bật để người dùng bấm × gỡ nhanh
  const chips: ActiveFilterChip[] = [
    ...(keyword
      ? [
          {
            key: 'keyword',
            label: `Từ khóa: "${keyword}"`,
            onRemove: () => setKeyword(''),
          },
        ]
      : []),
    ...(isPerishable !== null
      ? [
          {
            key: 'isPerishable',
            label: isPerishable ? 'Hàng tươi sống' : 'Hàng khô / thường',
            onRemove: () => setIsPerishable(null),
          },
        ]
      : []),
    ...(macroRegion
      ? [
          {
            key: `macro-region-${macroRegion}`,
            label: getRegionLabel(macroRegion),
            onRemove: () => setMacroRegion(null),
          },
        ]
      : []),
    ...selectedRegions.map((provinceCode) => ({
      key: `region-${provinceCode}`,
      label: getProvinceDisplayName(provinceCode),
      onRemove: () => toggleRegion(provinceCode),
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
    keyword,
    isPerishable,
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
    setIsPerishable,
    setMacroRegion,
    setPriceRange,
    setMinRating,
    setSort,
    toggleRegion,
    toggleStar,
    clearAll,
  }
}
