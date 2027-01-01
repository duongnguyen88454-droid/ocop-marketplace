import { ArrowLeftIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

import { useSellerCollectionDetail } from '../../../hooks/seller/useSellerCollectionDetail'
import { SellerCollectionProductPicker } from './SellerCollectionProductPicker'
import { SellerCollectionSubmittedList } from './SellerCollectionSubmittedList'
import { SellerCollectionSummaryHeader } from './SellerCollectionSummaryHeader'

// Trang Chi tiết & Đăng ký sản phẩm chiến dịch phía Seller (/seller/collections/:collectionId)
export function SellerCollectionDetailView() {
  const { collectionId } = useParams<{ collectionId: string }>()
  const detail = useSellerCollectionDetail(collectionId)

  if (detail.isLoading) {
    return (
      <div className="flex min-h-full flex-1 flex-col bg-card p-5">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="mt-3 h-8 w-80" />
        <Skeleton className="mt-2 h-4 w-full max-w-xl" />
        <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:col-span-7">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <div className="space-y-3 xl:col-span-5">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!detail.collection) {
    return (
      <div className="flex min-h-[60vh] flex-1 flex-col items-center justify-center bg-card p-6 text-center">
        <h3 className="text-lg font-semibold text-foreground">
          Không tìm thấy chiến dịch
        </h3>
        <Button
          size="sm"
          variant="outline"
          className="mt-4"
          nativeButton={false}
          render={<Link to="/seller/collections" />}
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại danh sách</span>
        </Button>
      </div>
    )
  }

  const isOpen = detail.collection.computedStatus === 'OPEN'

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-5 px-5 pt-4 pb-6">
          <SellerCollectionSummaryHeader
            collection={detail.collection}
            activeCount={detail.activeCount}
          />

          <Separator />

          {isOpen ? (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <SellerCollectionProductPicker
                  collection={detail.collection}
                  products={detail.products}
                  selectedIds={detail.selectedIds}
                  activeSubmittedIds={detail.activeSubmittedIds}
                  remainingSlots={detail.remainingSlots}
                  isSubmitting={detail.isSubmitting}
                  onToggleProduct={detail.toggleProduct}
                  onSubmit={detail.submitSelected}
                />
              </div>

              <div className="xl:col-span-5 xl:border-l xl:border-border/50 xl:pl-6">
                <SellerCollectionSubmittedList
                  collectionStatus={detail.collection.computedStatus}
                  submissions={detail.submissions}
                  onWithdraw={detail.withdrawProduct}
                />
              </div>
            </div>
          ) : (
            <SellerCollectionSubmittedList
              collectionStatus={detail.collection.computedStatus}
              submissions={detail.submissions}
              fullWidthGrid
              onWithdraw={detail.withdrawProduct}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
