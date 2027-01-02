import { DashboardLayout } from '../shared/DashboardLayout'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ListFilter } from 'lucide-react'
import type { Detail } from '../../types/adminDashboard.types'
import { initialFilters } from '../../utils/adminDashboard'
import { AdminDashboardFilterBar } from './AdminDashboardFilterBar'
import { AdminDashboardStatsBar } from './AdminDashboardStatsBar'
import { RevenueChart } from './RevenueChart'
import { ProvinceChart, CooperativeChart } from './MarketCharts'
import { ConversionCharts } from './ConversionCharts'
import { SecurityPanel } from './SecurityPanel'
import { DashboardDetailSheet } from './DashboardDetailSheet'
export function AdminDashboardView() {
  const [filters, set] = useState(initialFilters)
  const [detail, open] = useState<Detail>()
  return (
    <DashboardLayout
      title="Tổng quan kinh doanh"
      description="Theo dõi giao dịch, hành vi mua hàng và an toàn vận hành trên toàn sàn."
      action={
        <Button onClick={() => open({ type: 'orders', title: 'Đơn hàng trong kỳ' })}>
          <ListFilter />
          Xem đơn hàng
        </Button>
      }
    >
      <AdminDashboardFilterBar filters={filters} set={set} />
      {filters.from > filters.to ? (
        <p role="alert" className="text-destructive">
          Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.
        </p>
      ) : (
        <>
          <AdminDashboardStatsBar filters={filters} />
          <div className="grid gap-4 @min-[56rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <RevenueChart filters={filters} open={open} />
            <ProvinceChart
              filters={filters}
              select={(code) =>
                set({ ...filters, provinceCode: filters.provinceCode === code ? undefined : code })
              }
            />
          </div>
          <div className="grid gap-4 @min-[56rem]:grid-cols-2">
            <ConversionCharts
              filters={filters}
              select={(channel) =>
                set({ ...filters, channel: channel === filters.channel ? undefined : channel })
              }
            />
          </div>
          <CooperativeChart filters={filters} open={open} />
          <SecurityPanel filters={filters} open={open} />
          {detail && (
            <DashboardDetailSheet filters={filters} detail={detail} close={() => open(undefined)} />
          )}
        </>
      )}
    </DashboardLayout>
  )
}
