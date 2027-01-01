import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

// Khung Skeleton tải ban đầu cho trang Kiểm duyệt SP & Thiết kế trang sự kiện
export function AdminCollectionSubmissionsSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-4 bg-card p-5">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-8 w-80" />
      <Skeleton className="h-4 w-full max-w-2xl" />
      <div className="space-y-3 pt-4">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    </div>
  )
}

// Trạng thái không tìm thấy bộ sưu tập theo collectionId trên URL
export function AdminCollectionSubmissionsNotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-card p-8 text-center">
      <p className="text-base font-medium text-foreground">
        Không tìm thấy bộ sưu tập yêu cầu.
      </p>
      <Button
        variant="outline"
        nativeButton={false}
        render={<Link to="/admin/marketing/collections" />}
      >
        <ArrowLeftIcon className="size-4" />
        <span>Quay lại danh sách</span>
      </Button>
    </div>
  )
}

