import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface ListRowsSkeletonProps {
  rows?: number
  showThumbnail?: boolean
  showSidebar?: boolean
  className?: string
}

// Khung Skeleton danh sách dùng chung cho Giỏ hàng, Thanh toán, Đơn hàng & Chi tiết đơn hàng
export function ListRowsSkeleton({
  rows = 4,
  showThumbnail = false,
  showSidebar = false,
  className,
}: ListRowsSkeletonProps) {
  const rowItems = Array.from({ length: rows }, (_, idx) => (
    <div
      key={`list-sk-${idx}`}
      className="flex items-center justify-between gap-4 border-b border-border/60 py-4 last:border-b-0"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {showThumbnail && (
          <Skeleton className="size-16 shrink-0 rounded-xl sm:size-20" />
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3.5 w-1/3" />
        </div>
      </div>
      <Skeleton className="h-5 w-24 shrink-0" />
    </div>
  ))

  return (
    <div
      aria-busy="true"
      aria-label="Đang tải dữ liệu"
      className={cn(
        showSidebar
          ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]'
          : 'space-y-4',
        className,
      )}
    >
      <div className="rounded-xl bg-card px-4 py-2 shadow-xs sm:px-6">
        {rowItems}
      </div>

      {showSidebar && (
        <div className="space-y-4 rounded-xl bg-card p-5 shadow-xs">
          <Skeleton className="h-5 w-36" />
          <div className="space-y-2.5 border-y border-border/60 py-4">
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      )}
    </div>
  )
}

