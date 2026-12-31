import { useMemo } from 'react'

import { RelatedProductsBlock } from '@/components/related-products'
import type { RelatedProductTab } from '@/types'

import { toBestSellerRelatedProducts } from '../../../hooks/public/useCooperativeBestSellers'
import { useCooperativeProducts } from '../../../hooks/public/useCooperativeProducts'
import { CooperativeFilterBar } from './CooperativeFilterBar'
import { CooperativeProductGrid } from './CooperativeProductGrid'

const MAX_BEST_SELLERS = 8

interface CooperativeProductsTabProps {
  coopId: string
}

// Nội dung tab Sản phẩm trong gian hàng HTX (dùng chung 1 API danh sách sản phẩm, tự lọc top 8 bán chạy trong RAM)
export function CooperativeProductsTab({
  coopId,
}: CooperativeProductsTabProps) {
  const { products, isLoading: isLoadingProducts } =
    useCooperativeProducts(coopId)

  const bestSellers = useMemo(
    () => toBestSellerRelatedProducts(products, MAX_BEST_SELLERS),
    [products],
  )

  const bestSellerTabs = useMemo<RelatedProductTab[]>(
    () => [
      {
        id: 'coop-best-sellers',
        label: 'Bán chạy nhất',
        products: bestSellers,
      },
    ],
    [bestSellers],
  )

  return (
    <div className="space-y-10">
      {(isLoadingProducts || bestSellers.length > 0) && (
        <RelatedProductsBlock
          title="Sản phẩm bán chạy của HTX"
          tabs={bestSellerTabs}
          isLoading={isLoadingProducts}
        />
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside aria-label="Bộ lọc sản phẩm của HTX">
          <CooperativeFilterBar coopId={coopId} />
        </aside>

        <div className="min-w-0">
          <CooperativeProductGrid
            products={products}
            isLoading={isLoadingProducts}
          />
        </div>
      </div>
    </div>
  )
}
