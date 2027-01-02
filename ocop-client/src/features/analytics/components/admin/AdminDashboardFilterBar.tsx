import { ProvinceSelect } from '@/components/common/ProvinceSelect'

import type {
  Filters,
  OcopStarFilter,
  VietnamRegion,
} from '../../types/adminDashboard.types'
import {
  OCOP_STAR_FILTER_OPTIONS,
  PERISHABLE_FILTER_OPTIONS,
  REGION_FILTER_OPTIONS,
} from '../../utils/analyticsFilterConfig'
import { DashboardFilterBar, DashboardSelect } from '../shared/DashboardFilterBar'

// Thanh lọc toàn cục Admin BI: ngày, vùng miền, tỉnh thành, kênh, hàng tươi/khô, sao OCOP
export function AdminDashboardFilterBar({
  filters,
  set,
}: {
  filters: Filters
  set: (filters: Filters) => void
}) {
  const perishableValue =
    filters.isPerishable === undefined ? '' : String(filters.isPerishable)

  const extraRow = (
    <div className="grid min-w-0 grid-cols-1 gap-2.5 @min-[24rem]:grid-cols-3">
      <div className="grid min-w-0 gap-1.5 text-xs font-medium">
        Vùng miền
        <DashboardSelect
          label="Vùng miền"
          value={filters.region}
          options={REGION_FILTER_OPTIONS}
          onSelect={(value) =>
            set({
              ...filters,
              region: value as VietnamRegion | undefined,
              provinceCode: value ? undefined : filters.provinceCode,
            })
          }
        />
      </div>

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
        <label htmlFor="province">Tỉnh thành</label>
        <ProvinceSelect
          id="province"
          className="w-full bg-background data-[size=default]:h-10"
          value={filters.provinceCode ?? ''}
          placeholder="Toàn quốc"
          onChange={(provinceCode) =>
            set({
              ...filters,
              provinceCode: provinceCode || undefined,
              region: provinceCode ? undefined : filters.region,
            })
          }
        />
      </div>
    </DashboardFilterBar>
  )
}
