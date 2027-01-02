import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Skeleton } from '@/components/ui/skeleton'

interface StoryDetailLoadingProps {
  compact?: boolean
}

// Khung Skeleton tải trang chi tiết câu chuyện
export function StoryDetailLoading({ compact = false }: StoryDetailLoadingProps) {
  if (compact) {
    return (
      <div className="space-y-4 px-4 py-4">
        <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6">
      <Skeleton className="h-5 w-48" />
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-4">
          <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="col-span-4 space-y-3">
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

interface StoryDetailNotFoundProps {
  error?: string | null
  compact?: boolean
}

// Trạng thái không tìm thấy bài viết
export function StoryDetailNotFound({
  error,
  compact = false,
}: StoryDetailNotFoundProps) {
  if (compact) {
    return (
      <div className="px-4 py-12 text-center">
        <div className="rounded-2xl bg-card p-6 shadow-xs">
          <h1 className="text-base font-bold text-foreground">
            {error ?? 'Không tìm thấy câu chuyện'}
          </h1>
          <Link
            to="/stories"
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>Quay lại danh sách</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="rounded-2xl bg-card p-8 shadow-xs">
        <h1 className="text-lg font-bold text-foreground">
          {error ?? 'Không tìm thấy câu chuyện'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bài viết có thể chưa được xuất bản hoặc đường dẫn không còn tồn tại.
        </p>
        <Link
          to="/stories"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại danh sách câu chuyện</span>
        </Link>
      </div>
    </div>
  )
}

