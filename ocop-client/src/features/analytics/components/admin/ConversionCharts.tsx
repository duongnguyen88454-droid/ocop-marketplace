import { ConversionCharts as SharedConversionCharts } from '../shared/ConversionCharts'
import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type { Filters } from '../../types/adminDashboard.types'
export function ConversionCharts({
  filters,
  select,
}: {
  filters: Filters
  select: (channel: string) => void
}) {
  const report = useAdminReport('funnel', filters)
  return <SharedConversionCharts report={report} select={select} />
}
