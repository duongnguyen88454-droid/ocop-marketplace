import { useMemo, useState } from 'react'

import { toBestSellerRelatedProducts } from '../../../hooks/public/useCooperativeBestSellers'
import { useCooperativeProducts } from '../../../hooks/public/useCooperativeProducts'
import { CooperativeMobileBestSellers } from './CooperativeMobileBestSellers'
import { CooperativeMobileProductFilters } from './CooperativeMobileProductFilters'
import { CooperativeMobileProductGrid } from './CooperativeMobileProductGrid'

const PAGE_SIZE = 6
const MAX_BEST_SELLERS = 8

interface CooperativeMobileProductsTabProps {
  coopId: string
}

// Tab Sản phẩm của HTX trên Mobile: dùng chung 1 API danh sách sản phẩm và tự lọc top 8 bán chạy trong RAM
export function CooperativeMobileProductsTab({
  coopId,
}: CooperativeMobileProductsTabProps) {
  const { products, isLoading: isLoadingProducts } =
    useCooperativeProducts(coopId)

  const [keyword, setKeyword] = useState('')
  const [selectedStar, setSelectedStar] = useState<number | null>(null)
  const [page, setPage] = useState(1)

  const bestSellers = useMemo(
    () => toBestSellerRelatedProducts(products, MAX_BEST_SELLERS),
    [products],
  )

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return products.filter((item) => {
      if (selectedStar !== null && item.ocopStar !== selectedStar) return false
      if (q && !item.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [keyword, products, selectedStar])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  return (
    <div className="space-y-5">
      <CooperativeMobileBestSellers
        products={bestSellers}
        isLoading={isLoadingProducts}
      />

      <div className="space-y-3">
        <CooperativeMobileProductFilters
          totalCount={filteredProducts.length}
          keyword={keyword}
          selectedStar={selectedStar}
          onKeywordChange={(next) => {
            setKeyword(next)
            setPage(1)
          }}
          onStarChange={(next) => {
            setSelectedStar(next)
            setPage(1)
          }}
        />

        <CooperativeMobileProductGrid
          products={visibleProducts}
          isLoading={isLoadingProducts}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  )
}
