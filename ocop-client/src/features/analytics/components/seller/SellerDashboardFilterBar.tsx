import type { SellerFilters, HtxProductPerformanceItem } from '../../types/sellerDashboard.types'
import { DashboardFilterBar, DashboardSelect } from '../shared/DashboardFilterBar'

export function SellerDashboardFilterBar({
  filters,
  set,
  items,
}: {
  filters: SellerFilters
  set: (value: SellerFilters) => void
  items?: HtxProductPerformanceItem[]
}) {
  const options = [
    { value: '', label: 'Tất cả sản phẩm' },
    ...(items ?? []).map((p) => ({ value: p.productId, label: p.productName })),
  ]
  return (
    <DashboardFilterBar filters={filters} set={set}>
      <div className="grid min-w-0 gap-1.5 text-xs font-medium">
        Sản phẩm
        <DashboardSelect
          label="Sản phẩm"
          disabled={!items}
          options={options}
          value={filters.productId}
          onSelect={(productId) => set({ ...filters, productId })}
        />
      </div>
    </DashboardFilterBar>
  )
}
