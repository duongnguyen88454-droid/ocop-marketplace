import { ProvinceSelect } from '@/components/common/ProvinceSelect'
import type { Filters } from '../../types/adminDashboard.types'
import { DashboardFilterBar } from '../shared/DashboardFilterBar'

export function AdminDashboardFilterBar({
  filters,
  set,
}: {
  filters: Filters
  set: (filters: Filters) => void
}) {
  return (
    <DashboardFilterBar filters={filters} set={set}>
      <div className="grid min-w-0 gap-1.5 text-xs font-medium">
        <label htmlFor="province">Tỉnh thành</label>
        <ProvinceSelect
          id="province"
          className="w-full bg-background data-[size=default]:h-10"
          value={filters.provinceCode ?? ''}
          placeholder="Toàn quốc"
          onChange={(provinceCode) => set({ ...filters, provinceCode })}
        />
      </div>
    </DashboardFilterBar>
  )
}
