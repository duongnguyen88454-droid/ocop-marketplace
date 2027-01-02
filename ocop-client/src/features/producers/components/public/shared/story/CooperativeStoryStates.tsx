import { BookOpenIcon } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'

// Trạng thái Skeleton loading khi tải danh sách câu chuyện của HTX
export function CooperativeStoryLoading() {
  const skeletons = [0, 1].map((idx) => (
    <div
      key={`coop-story-skeleton-${idx}`}
      className="flex flex-col gap-4 rounded-xl bg-card p-4 shadow-xs sm:flex-row"
    >
      <Skeleton className="aspect-[16/10] w-full shrink-0 rounded-lg sm:w-52" />
      <div className="flex-1 space-y-2.5 py-1">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  ))

  return <div className="space-y-4">{skeletons}</div>
}

interface CooperativeStoryEmptyProps {
  storySlug?: string | null
}

// Trạng thái rỗng khi HTX chưa có câu chuyện xuất bản nào
export function CooperativeStoryEmpty({
  storySlug,
}: CooperativeStoryEmptyProps) {
  return (
    <article className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-card px-6 py-12 text-center shadow-xs">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <BookOpenIcon className="size-6" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground">
        {storySlug
          ? 'Câu chuyện thương hiệu đang được biên tập'
          : 'Hợp tác xã chưa đăng tải câu chuyện thương hiệu'}
      </h3>

      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        Thông tin chi tiết về vùng nguyên liệu, quy trình canh tác và hành trình
        đạt chứng nhận OCOP sẽ sớm được Hợp tác xã cập nhật tại đây.
      </p>
    </article>
  )
}

