import { Skeleton } from '@/components/ui/skeleton'

// Khung Skeleton trang Gian hàng Hợp tác xã dùng chung cho cả Desktop và Mobile
export function CooperativeDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải thông tin Hợp tác xã"
      className="overflow-hidden rounded-xl bg-card shadow-xs"
    >
      <Skeleton className="h-32 w-full rounded-none sm:h-48" />

      <div className="px-4 pb-5 sm:px-6">
        <div className="flex items-end gap-4">
          <Skeleton className="relative z-10 -mt-10 size-20 shrink-0 rounded-full border-4 border-card sm:-mt-16 sm:size-32" />
          <div className="min-w-0 flex-1 space-y-2 pt-3">
            <Skeleton className="h-6 w-2/3 max-w-xs" />
            <Skeleton className="h-4 w-1/2 max-w-sm" />
          </div>
        </div>
      </div>

      <div className="border-t border-border/60 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Skeleton className="h-52 rounded-xl" />
          <Skeleton className="h-52 rounded-xl" />
          <Skeleton className="hidden h-52 rounded-xl sm:block" />
        </div>
      </div>
    </div>
  )
}

