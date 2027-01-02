import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface ProductCardSkeletonProps {
  className?: string
}

// Khung Skeleton khớp đúng tỷ lệ và cấu trúc của ProductCard khi đang tải API (dùng shadcn Skeleton)
export function ProductCardSkeleton({ className }: ProductCardSkeletonProps) {
  return (
    <li
      aria-hidden="true"
      className={cn(
        'flex min-w-0 flex-col rounded-xl bg-card p-3 shadow-xs',
        className,
      )}
    >
      <Skeleton className="aspect-[4/3] w-full rounded-xl" />

      <div className="mt-2.5 flex flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-16" />
        </div>

        <div className="space-y-1.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>

        <div className="mt-0.5 flex items-baseline justify-between gap-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-3.5 w-12" />
        </div>

        <div className="mt-auto flex items-center gap-1.5 border-t border-border/60 pt-2.5">
          <Skeleton className="size-3.5 rounded-full" />
          <Skeleton className="h-3.5 w-28" />
        </div>
      </div>
    </li>
  )
}
