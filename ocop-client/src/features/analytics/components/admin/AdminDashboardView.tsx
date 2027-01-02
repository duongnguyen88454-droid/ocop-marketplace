import { useState } from 'react'
import { ListFilter } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { Detail, Filters } from '../../types/adminDashboard.types'
import { initialFilters } from '../../utils/adminDashboard'
import { buildAdminActiveBadges } from '../../utils/analyticsFilterConfig'
import { ActiveFiltersBar } from '../shared/ActiveFiltersBar'
import { DashboardLayout } from '../shared/DashboardLayout'
import { AdminDashboardFilterBar } from './AdminDashboardFilterBar'
import { AdminDashboardStatsBar } from './AdminDashboardStatsBar'
import { ConversionCharts } from './ConversionCharts'
import { CooperativeScatterPanel } from './CooperativeScatterPanel'
import { DashboardDetailSheet } from './DashboardDetailSheet'
import { ProvinceChoroplethPanel } from './ProvinceChoroplethPanel'
import { RevenueChart } from './RevenueChart'
import { SecurityPanel } from './SecurityPanel'

// Màn hình điều phối Admin BI Dashboard với Cross-filtering, Choropleth 34 tỉnh & Drill-down
export function AdminDashboardView() {
  const [filters, setFilters] = useState<Filters>(initialFilters)
  const [selectedCoopName, setSelectedCoopName] = useState<string>()
  const [detail, open] = useState<Detail>()

  const updateFilters = (next: Filters) => {
    if (!next.coopId) setSelectedCoopName(undefined)
    setFilters(next)
  }

  const toggleCoop = (coopId: string, cooperativeName: string) => {
    if (filters.coopId === coopId) {
      updateFilters({ ...filters, coopId: undefined })
    } else {
      setSelectedCoopName(cooperativeName)
      setFilters({ ...filters, coopId })
    }
  }

  const activeBadges = buildAdminActiveBadges(
    filters,
    selectedCoopName,
    updateFilters,
  )

  return (
    <DashboardLayout
      action={
        <Button
          onClick={() => open({ type: 'orders', title: 'Đơn hàng trong kỳ' })}
        >
          <ListFilter />
          Xem đơn hàng
        </Button>
      }
    >
      <AdminDashboardFilterBar filters={filters} set={updateFilters} />
      <ActiveFiltersBar
        badges={activeBadges}
        onClearAll={() => updateFilters(initialFilters())}
      />

      {filters.from > filters.to ? (
        <p role="alert" className="text-destructive">
          Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.
        </p>
      ) : (
        <>
          <AdminDashboardStatsBar filters={filters} open={open} />
          <div className="grid gap-4 @min-[64rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <RevenueChart filters={filters} open={open} />
            <ProvinceChoroplethPanel
              filters={filters}
              select={(code) =>
                updateFilters({
                  ...filters,
                  region: undefined,
                  provinceCode: filters.provinceCode === code ? undefined : code,
                })
              }
            />
          </div>
          <div className="grid gap-4 @min-[56rem]:grid-cols-2">
            <ConversionCharts
              filters={filters}
              select={(channel) =>
                updateFilters({
                  ...filters,
                  channel: channel === filters.channel ? undefined : channel,
                })
              }
            />
          </div>
          <CooperativeScatterPanel
            filters={filters}
            selectedCoopName={selectedCoopName}
            onSelectCoop={toggleCoop}
            open={open}
          />
          <SecurityPanel filters={filters} open={open} />
          {detail && (
            <DashboardDetailSheet
              filters={filters}
              detail={detail}
              close={() => open(undefined)}
            />
          )}
        </>
      )}
    </DashboardLayout>
  )
}
