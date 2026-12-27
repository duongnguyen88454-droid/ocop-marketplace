import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import type { VietnamRegion } from '@/constants/vietnamProvinces'
import type { ProductSortOption } from '@/features/products/types/publicProduct.types'

const VALID_MACRO_REGIONS: VietnamRegion[] = ['NORTH', 'CENTRAL', 'SOUTH']

function parseMacroRegionParam(raw: string | null): VietnamRegion | null {
  if (!raw) return null
  const upper = raw.trim().toUpperCase()
  return VALID_MACRO_REGIONS.includes(upper as VietnamRegion)
    ? (upper as VietnamRegion)
    : null
}

// Danh sách giá trị hợp lệ của query `sortBy` khớp 100% với GET /api/v1/products
const VALID_SORT_OPTIONS: ProductSortOption[] = [
  'newest',
  'best_selling',
  'rating',
  'price_asc',
  'price_desc',
]

function parseSortParam(raw: string | null): ProductSortOption {
  if (raw && VALID_SORT_OPTIONS.includes(raw as ProductSortOption)) {
    return raw as ProductSortOption
  }
  return 'newest'
}

function parseIsPerishableParam(raw: string | null): boolean | null {
  if (raw === 'true') return true
  if (raw === 'false') return false
  return null
}

// Hook nhỏ chuyên đọc và ghi các bộ lọc sản phẩm trên URL (?keyword, ?ocopStar, ?provinceCode, ?isPerishable, ?sortBy)
export function useProductFilterParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const keyword = (searchParams.get('keyword') ?? '').trim()
  const isPerishable = parseIsPerishableParam(searchParams.get('isPerishable'))
  const macroRegion = parseMacroRegionParam(searchParams.get('region'))
  const sort = parseSortParam(searchParams.get('sortBy'))

  const selectedRegions = useMemo(
    () => searchParams.getAll('provinceCode').filter(Boolean),
    [searchParams],
  )

  const selectedStars = useMemo(
    () =>
      searchParams
        .getAll('ocopStar')
        .map((value) => Number(value))
        .filter((star) => star === 3 || star === 4 || star === 5),
    [searchParams],
  )

  const setKeyword = useCallback(
    (next: string) => {
      const nextParams = new URLSearchParams(searchParams)
      const trimmed = next.trim()
      if (trimmed) nextParams.set('keyword', trimmed)
      else nextParams.delete('keyword')
      setSearchParams(nextParams, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const setIsPerishable = useCallback(
    (next: boolean | null) => {
      const nextParams = new URLSearchParams(searchParams)
      if (next === null) nextParams.delete('isPerishable')
      else nextParams.set('isPerishable', String(next))
      setSearchParams(nextParams, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const setSort = useCallback(
    (next: ProductSortOption) => {
      const nextParams = new URLSearchParams(searchParams)
      if (next === 'newest') nextParams.delete('sortBy')
      else nextParams.set('sortBy', next)
      setSearchParams(nextParams, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const toggleRegion = useCallback(
    (region: string) => {
      const nextParams = new URLSearchParams(searchParams)
      const current = nextParams.getAll('provinceCode')
      const updated = current.includes(region)
        ? current.filter((item) => item !== region)
        : [...current, region]
      nextParams.delete('provinceCode')
      updated.forEach((value) => nextParams.append('provinceCode', value))
      setSearchParams(nextParams, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const toggleStar = useCallback(
    (star: number) => {
      const nextParams = new URLSearchParams(searchParams)
      const starStr = String(star)
      const current = nextParams.getAll('ocopStar')
      const updated = current.includes(starStr)
        ? current.filter((item) => item !== starStr)
        : [...current, starStr]
      nextParams.delete('ocopStar')
      updated.forEach((value) => nextParams.append('ocopStar', value))
      setSearchParams(nextParams, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const setMacroRegion = useCallback(
    (next: VietnamRegion | null) => {
      const nextParams = new URLSearchParams(searchParams)
      if (!next) nextParams.delete('region')
      else nextParams.set('region', next)
      // Khi đổi miền, xóa các tỉnh cụ thể đang tick để tránh xung đột chéo miền
      nextParams.delete('provinceCode')
      setSearchParams(nextParams, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const clearUrlFilters = useCallback(() => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('keyword')
    nextParams.delete('isPerishable')
    nextParams.delete('region')
    nextParams.delete('provinceCode')
    nextParams.delete('ocopStar')
    setSearchParams(nextParams, { replace: true })
  }, [searchParams, setSearchParams])

  return {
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
  }
}

