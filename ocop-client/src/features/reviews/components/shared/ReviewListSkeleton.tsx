import { Skeleton } from '@/components/ui/skeleton'

// Skeleton tải khối danh sách đánh giá sản phẩm
export function ReviewListSkeleton() {
  const rows = [0, 1].map((key) => (
    <div
      key={key}
      className="grid grid-cols-1 gap-4 border-t border-border/60 py-5 sm:grid-cols-[220px_minmax(0,1fr)]"
    >
      <div className="flex items-start gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    </div>
  ))

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-5 w-44" />
        </div>
        <Skeleton className="h-9 w-36 rounded-full" />
      </div>
      <div>{rows}</div>
    </div>
  )
}

