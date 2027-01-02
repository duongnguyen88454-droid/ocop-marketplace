import { Skeleton } from '@/components/ui/skeleton'

import { ListRowsSkeleton } from './ListRowsSkeleton'

// Khung Skeleton vùng nội dung chính trong DashboardShell (giữ Sidebar & Header hiển thị tức thì)
export function DashboardContentSkeleton() {
  const statCards = Array.from({ length: 3 }, (_, idx) => (
    <div
      key={`dash-stat-sk-${idx}`}
      className="space-y-2.5 rounded-xl bg-card p-5 shadow-xs"
    >
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="h-7 w-20" />
    </div>
  ))

  return (
    <div
      aria-busy="true"
      aria-label="Đang tải nội dung"
      className="space-y-5 p-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{statCards}</div>

      <ListRowsSkeleton rows={4} />
    </div>
  )
}

