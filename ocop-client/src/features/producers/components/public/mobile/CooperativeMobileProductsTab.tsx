import { useMemo, useState } from 'react'

import { useCooperativeBestSellers } from '../../../hooks/public/useCooperativeBestSellers'
import { useCooperativeProducts } from '../../../hooks/public/useCooperativeProducts'
import { CooperativeMobileBestSellers } from './CooperativeMobileBestSellers'
import { CooperativeMobileProductFilters } from './CooperativeMobileProductFilters'
import { CooperativeMobileProductGrid } from './CooperativeMobileProductGrid'

const PAGE_SIZE = 6

interface CooperativeMobileProductsTabProps {
  coopId: string
}

// Tab Sản phẩm của HTX trên Mobile: điều phối 3 khối nhỏ (Bán chạy / Bộ lọc / Lưới phân trang)
export function CooperativeMobileProductsTab({
  coopId,
}: CooperativeMobileProductsTabProps) {
  const { products: bestSellers, isLoading: isLoadingBestSellers } =
    useCooperativeBestSellers(coopId)
  const { products, isLoading: isLoadingProducts } =
    useCooperativeProducts(coopId)

  const [keyword, setKeyword] = useState('')
  const [selectedStar, setSelectedStar] = useState<number | null>(null)
  const [page, setPage] = useState(1)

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
        isLoading={isLoadingBestSellers}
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
