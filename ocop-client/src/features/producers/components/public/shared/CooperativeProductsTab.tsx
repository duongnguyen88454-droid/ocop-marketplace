import { useMemo } from 'react'

import { RelatedProductsBlock } from '@/components/related-products'
import type { RelatedProductTab } from '@/types'

import { useCooperativeBestSellers } from '../../../hooks/public/useCooperativeBestSellers'
import { useCooperativeProducts } from '../../../hooks/public/useCooperativeProducts'
import { CooperativeFilterBar } from './CooperativeFilterBar'
import { CooperativeProductGrid } from './CooperativeProductGrid'

interface CooperativeProductsTabProps {
  coopId: string
}

// Nội dung tab Sản phẩm trong gian hàng HTX (sản phẩm bán chạy phía trên + cột bộ lọc trái & lưới sản phẩm phải)
export function CooperativeProductsTab({
  coopId,
}: CooperativeProductsTabProps) {
  const bestSellers = useCooperativeBestSellers(coopId) // mocks
  const products = useCooperativeProducts(coopId) // mocks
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
    <div className="space-y-8">
      {bestSellers.length > 0 && (
        <RelatedProductsBlock
          title="Sản phẩm bán chạy của HTX"
          tabs={bestSellerTabs}
        />
      )}

      <div className="grid grid-cols-1 gap-6 border-t border-border pt-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside aria-label="Bộ lọc sản phẩm của HTX">
          <CooperativeFilterBar coopId={coopId} />
        </aside>

        <div className="min-w-0">
          <CooperativeProductGrid products={products} />
        </div>
      </div>
    </div>
  )
}
