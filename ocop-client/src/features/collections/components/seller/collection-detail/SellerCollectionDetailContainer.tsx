import {
  ArrowLeftIcon,
  Loader2Icon,
  LockIcon,
  SendIcon,
} from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

import { useSellerCollectionDetail } from '../../../hooks/useSellerCollectionDetail'
import {
  COLLECTION_SEASON_LABELS,
  COLLECTION_STATUS_META,
  formatShortDateVn,
} from '../../../utils/collectionMeta'
import { SellerCollectionProductPicker } from './SellerCollectionProductPicker'
import { SellerCollectionSubmittedList } from './SellerCollectionSubmittedList'

// Khối điều phối trang Chi tiết & Đăng ký sản phẩm chiến dịch của HTX (/seller/collections/:collectionId)
export function SellerCollectionDetailContainer() {
  const { collectionId } = useParams<{ collectionId: string }>()
  const {
    collection,
    selectableProducts,
    selectedProductIds,
    remainingQuota,
    isLoading,
    isSubmitting,
    withdrawingId,
    toggleProduct,
    submitSelected,
    withdrawProduct,
  } = useSellerCollectionDetail(collectionId)

  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-3 bg-card p-6">
        <Spinner className="size-7 text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải chi tiết chiến dịch...
        </p>
      </div>
    )
  }

  if (!collection) {
    return (
      <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-card p-6 text-center">
        <h1 className="text-lg font-bold text-foreground">
          Không tìm thấy chiến dịch này
        </h1>
        <Link
          to="/seller/collections"
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại danh sách chiến dịch</span>
        </Link>
      </div>
    )
  }

  const isRegistrationOpen = collection.computedStatus === 'OPEN'
  const statusMeta = COLLECTION_STATUS_META[collection.computedStatus]

  return (
    <div className="flex min-h-full flex-1 flex-col bg-card">
      <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-card px-5 py-3">
        <div className="flex items-center gap-3">
          <Link
            to="/seller/collections"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" />
            <span>Quay lại</span>
          </Link>
          <span className="h-4 w-px bg-border" />
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
            {statusMeta.label}
          </span>
        </div>

        {isRegistrationOpen && (
          <Button
            type="button"
            size="sm"
            disabled={isSubmitting || selectedProductIds.length === 0}
            onClick={() => void submitSelected()}
          >
            {isSubmitting ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <SendIcon className="size-4" />
            )}
            <span>Gửi đăng ký ({selectedProductIds.length} SP)</span>
          </Button>
        )}
      </header>

      <div className="mx-auto w-full max-w-6xl space-y-5 p-5">
        <section className="flex flex-col gap-4 rounded-xl bg-muted/35 p-5 sm:flex-row sm:items-center">
          {collection.bannerUrl && (
            <div className="aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-56">
              <img
                src={collection.bannerUrl}
                alt={collection.title}
                className="size-full object-cover"
              />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <span className="inline-block rounded-md bg-card px-2 py-0.5 text-xs font-semibold text-primary">
              {COLLECTION_SEASON_LABELS[collection.seasonTag]}
            </span>
            <h1 className="text-xl font-bold text-foreground">
              {collection.title}
            </h1>
            {collection.description && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {collection.description}
              </p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground tabular-nums">
              <span>
                Mở ĐK: {formatShortDateVn(collection.registrationStart)} –{' '}
                {formatShortDateVn(collection.registrationDeadline)}
              </span>
              <span>
                Chạy: {formatShortDateVn(collection.startDate)} –{' '}
                {formatShortDateVn(collection.endDate)}
              </span>
              <span>
                Tiêu chí: Tối đa {collection.maxProductsPerCoop} SP
                {collection.minOcopStar ? ` • ≥ ${collection.minOcopStar}★` : ''}
                {collection.minAvailableStock
                  ? ` • Tồn ≥ ${collection.minAvailableStock}`
                  : ''}
              </span>
            </div>
          </div>
        </section>

        <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/12 px-4 py-3 text-xs text-amber-800">
          <LockIcon className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            <strong>Lưu ý khóa chỉnh sửa:</strong> Sản phẩm đang ở trạng thái{' '}
            <strong>Chờ duyệt</strong> hoặc <strong>Đã duyệt tham gia</strong>{' '}
            sẽ tạm khóa chỉnh sửa thông tin &amp; giá cho đến hết ngày kết thúc
            chiến dịch ({formatShortDateVn(collection.endDate)}). Nếu cần sửa
            khi chưa chạy chiến dịch, bạn có thể bấm <strong>Rút SP</strong> rồi
            nộp lại.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="space-y-3 lg:col-span-5">
            <h2 className="text-sm font-bold text-foreground">
              Sản phẩm HTX đã đăng ký ({collection.mySubmissions.length})
            </h2>
            <SellerCollectionSubmittedList
              submissions={collection.mySubmissions}
              collectionStartDate={collection.startDate}
              withdrawingId={withdrawingId}
              onWithdraw={(pid) => void withdrawProduct(pid)}
            />
          </section>

          <section className="space-y-3 lg:col-span-7">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold text-foreground">
                Chọn sản phẩm đủ chuẩn tham gia
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                Còn được chọn tối đa {remainingQuota} SP
              </span>
            </div>

            <SellerCollectionProductPicker
              products={selectableProducts}
              selectedIds={selectedProductIds}
              isRegistrationOpen={isRegistrationOpen}
              remainingQuota={remainingQuota}
              onToggle={toggleProduct}
            />
          </section>
        </div>
      </div>
    </div>
  )
}

