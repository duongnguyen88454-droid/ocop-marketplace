import type { OcopStarFilter } from '../../types/adminDashboard.types'
import type {
  HtxProductPerformanceItem,
  SellerFilters,
} from '../../types/sellerDashboard.types'
import {
  OCOP_STAR_FILTER_OPTIONS,
  PERISHABLE_FILTER_OPTIONS,
} from '../../utils/analyticsFilterConfig'
import { DashboardFilterBar, DashboardSelect } from '../shared/DashboardFilterBar'

// Thanh lọc Seller HTX BI: ngày, sản phẩm, kênh, phân loại hàng tươi/khô và hạng sao OCOP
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
  const perishableValue =
    filters.isPerishable === undefined ? '' : String(filters.isPerishable)

  const extraRow = (
    <div className="grid min-w-0 grid-cols-1 gap-2.5 @min-[24rem]:grid-cols-2">
      <div className="grid min-w-0 gap-1.5 text-xs font-medium">
        Phân loại hàng
        <DashboardSelect
          label="Phân loại hàng"
          value={perishableValue}
          options={PERISHABLE_FILTER_OPTIONS}
          onSelect={(value) =>
            set({
              ...filters,
              isPerishable:
                value === 'true' ? true : value === 'false' ? false : undefined,
            })
          }
        />
      </div>

      <div className="grid min-w-0 gap-1.5 text-xs font-medium">
        Hạng sao OCOP
        <DashboardSelect
          label="Hạng sao OCOP"
          value={filters.ocopStar}
          options={OCOP_STAR_FILTER_OPTIONS}
          onSelect={(value) =>
            set({ ...filters, ocopStar: value as OcopStarFilter | undefined })
          }
        />
      </div>
    </div>
  )

  return (
    <DashboardFilterBar filters={filters} set={set} extraRow={extraRow}>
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
