import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { AdminGranularity } from '../../types/adminDashboard.types'

const labels = { day: 'Ngày', week: 'Tuần', month: 'Tháng' }
export function PeriodTabs<T extends AdminGranularity>({
  value,
  options,
  onChange,
}: {
  value: T
  options: readonly T[]
  onChange: (unit: T) => void
}) {
  const tabs = options.map((unit) => (
    <TabsTrigger key={unit} value={unit}>
      {labels[unit]}
    </TabsTrigger>
  ))
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        const unit = options.find((o) => o === next)
        if (unit) onChange(unit)
      }}
    >
      <TabsList aria-label="Kỳ thống kê">{tabs}</TabsList>
    </Tabs>
  )
}
