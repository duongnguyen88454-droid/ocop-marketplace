import { ArrowLeftIcon, PackageCheckIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Card, CardContent } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import {
  type SubmissionTabFilter,
  useAdminCollectionSubmissions,
} from '../../../hooks/useAdminCollectionSubmissions'
import { formatShortDateVn } from '../../../utils/collectionMeta'
import { AdminSubmissionCard } from './AdminSubmissionCard'

const SUBMISSION_TABS: { value: SubmissionTabFilter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Đã từ chối' },
  { value: 'WITHDRAWN', label: 'HTX đã rút' },
]

// Khối điều phối trang Duyệt sản phẩm HTX nộp vào chiến dịch (/admin/collections/:collectionId/submissions)
export function AdminCollectionSubmissionsContainer() {
  const { collectionId } = useParams<{ collectionId: string }>()
  const {
    collection,
    submissions,
    statusFilter,
    isLoading,
    reviewingProductId,
    setStatusFilter,
    approveProduct,
    rejectProduct,
  } = useAdminCollectionSubmissions(collectionId)

  const tabButtons = SUBMISSION_TABS.map((tab) => {
    const active = statusFilter === tab.value
    return (
      <button
        key={tab.value}
        type="button"
        onClick={() => setStatusFilter(tab.value)}
        className={cn(
          'relative shrink-0 cursor-pointer pb-3 text-sm transition-colors',
          active
            ? 'font-semibold text-primary after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:rounded-full after:bg-primary'
            : 'font-medium text-muted-foreground hover:text-foreground',
        )}
      >
        {tab.label}
      </button>
    )
  })

  const submissionCards = submissions.map((item) => (
    <AdminSubmissionCard
      key={`${item.collectionId}-${item.productId}`}
      item={item}
      isReviewing={reviewingProductId === item.productId}
      onApprove={(pid, order) => void approveProduct(pid, order)}
      onReject={(pid, reason) => void rejectProduct(pid, reason)}
    />
  ))

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-card px-5 py-3">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/collections"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeftIcon className="size-4" />
              <span>Quay lại</span>
            </Link>
            <span className="h-4 w-px bg-border" />
            <div>
              <h1 className="text-base font-bold text-foreground">
                {collection?.title ?? 'Duyệt sản phẩm chiến dịch'}
              </h1>
              {collection && (
                <p className="text-xs text-muted-foreground tabular-nums">
                  Chạy: {formatShortDateVn(collection.startDate)} –{' '}
                  {formatShortDateVn(collection.endDate)} • Tối đa{' '}
                  {collection.maxProductsPerCoop} SP/HTX
                </p>
              )}
            </div>
          </div>
        </header>

        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-5">
          <div className="flex gap-5 overflow-x-auto border-b border-border/50 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tabButtons}
          </div>

          {isLoading ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12">
              <Spinner className="size-7 text-primary" />
              <p className="text-sm text-muted-foreground">
                Đang tải danh sách sản phẩm đăng ký...
              </p>
            </div>
          ) : submissions.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <PackageCheckIcon className="size-6" />
              </span>
              <h2 className="text-base font-bold text-foreground">
                Chưa có sản phẩm nào ở trạng thái này
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Các sản phẩm HTX đăng ký tham gia chiến dịch sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            <div className="space-y-3">{submissionCards}</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

