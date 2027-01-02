import { Skeleton } from '@/components/ui/skeleton'

// Skeleton tải trang /stories khớp đúng bố cục Featured 8+4 cột + Lưới 3 cột
export function StoriesPageSkeleton() {
  const cardSkeletons = [0, 1, 2].map((index) => (
    <div
      key={index}
      className="overflow-hidden rounded-xl bg-card shadow-xs"
    >
      <Skeleton className="h-52 w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <div className="pt-2">
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    </div>
  ))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-[340px] rounded-2xl sm:h-[380px] lg:col-span-8" />
        <Skeleton className="h-[340px] rounded-2xl sm:h-[380px] lg:col-span-4" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cardSkeletons}
      </div>
    </div>
  )
}

