import { Skeleton } from '@/components/ui/skeleton'

// Khung Skeleton loading cho trang truy xuất nguồn gốc QR (/trace/:batchCode)
export function BatchTraceSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <div className="rounded-xl bg-card p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Skeleton className="h-40 w-full rounded-xl sm:size-36 sm:shrink-0" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-3/4" />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Skeleton className="h-14 rounded-lg" />
              <Skeleton className="h-14 rounded-lg" />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card p-5 shadow-xs">
        <Skeleton className="h-5 w-48" />
        <div className="mt-4 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}

