import { useMemo, useState } from 'react'
import { CheckCircle2Icon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { OpenDisputeDialog } from '@/features/disputes'
import type {
  SubOrder,
  SubOrderDisputeStatus,
} from '@/features/orders/types/order.types'
import { SubOrderReviewDialog } from '@/features/reviews'

import { buildReviewableProducts } from '../../../utils/buildReviewableProducts'
import { ConfirmReceiptDialog } from './ConfirmReceiptDialog'

const DISPUTE_ACTION_LABELS: Record<SubOrderDisputeStatus, string> = {
  OPEN: 'Đã gửi khiếu nại · Theo dõi',
  UNDER_REVIEW: 'Khiếu nại đang xử lý · Theo dõi',
  RESOLVED: 'Khiếu nại đã xử lý · Xem chi tiết',
}

interface SubOrderDeliveredActionsProps {
  subOrder: SubOrder
  onConfirmReceived: (updated: SubOrder) => void
  onProductReviewed: (subOrderId: string, productId: string) => void
}

// Cụm thao tác khi đơn con đã giao: Khiếu nại, Xác nhận nhận hàng -> bật Dialog đánh giá, và nút Đánh giá 1 lần/SP
export function SubOrderDeliveredActions({
  subOrder,
  onConfirmReceived,
  onProductReviewed,
}: SubOrderDeliveredActionsProps) {
  const [reviewDialog, setReviewDialog] = useState<{
    open: boolean
    mode: 'post-confirm' | 'manual'
  }>({ open: false, mode: 'manual' })
  const [localDisputeStatus, setLocalDisputeStatus] =
    useState<SubOrderDisputeStatus | null>(null)

  const activeDisputeStatus = localDisputeStatus ?? subOrder.disputeStatus ?? null

  const batchCodes = useMemo(
    () => subOrder.items.map((item) => item.batchCode),
    [subOrder.items],
  )
  const reviewableProducts = useMemo(
    () => buildReviewableProducts(subOrder.items),
    [subOrder.items],
  )
  const reviewedIds = useMemo(
    () => subOrder.reviewedProductIds ?? [],
    [subOrder.reviewedProductIds],
  )
  const reviewedSet = useMemo(() => new Set(reviewedIds), [reviewedIds])
  const unreviewedCount = reviewableProducts.filter(
    (product) => !reviewedSet.has(product.productId),
  ).length

  const handleReceiptConfirmed = (updated: SubOrder) => {
    onConfirmReceived(updated)
    const updatedReviewedSet = new Set(updated.reviewedProductIds ?? [])
    const hasUnreviewed = buildReviewableProducts(updated.items).some(
      (product) => !updatedReviewedSet.has(product.productId),
    )
    if (hasUnreviewed) {
      setReviewDialog({ open: true, mode: 'post-confirm' })
    }
  }

  // Khi đơn con đã gửi khiếu nại: ẩn toàn bộ nút không liên quan (Xác nhận nhận hàng, Đánh giá...) và chỉ giữ liên kết theo dõi khiếu nại
  if (activeDisputeStatus) {
    return (
      <Link
        to="/disputes"
        className="inline-flex h-8 items-center rounded-md bg-amber-50 px-3 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
      >
        {DISPUTE_ACTION_LABELS[activeDisputeStatus]}
      </Link>
    )
  }

  return (
    <>
      {subOrder.buyerConfirmedAt ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
            <CheckCircle2Icon className="size-4" /> Đã xác nhận nhận hàng
          </span>

          {unreviewedCount > 0 ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setReviewDialog({ open: true, mode: 'manual' })}
            >
              Đánh giá sản phẩm
            </Button>
          ) : (
            reviewableProducts.length > 0 && (
              <span className="rounded-md bg-primary-light px-2.5 py-1 text-xs font-medium text-primary">
                Đã đánh giá
              </span>
            )
          )}
        </div>
      ) : (
        <>
          <OpenDisputeDialog
            subOrderId={subOrder.id}
            orderCode={subOrder.orderCode}
            batchCodes={batchCodes}
            onSubmitted={() => setLocalDisputeStatus('OPEN')}
          />
          <ConfirmReceiptDialog
            order={subOrder}
            onConfirmed={handleReceiptConfirmed}
          />
        </>
      )}

      {reviewableProducts.length > 0 && (
        <SubOrderReviewDialog
          open={reviewDialog.open}
          mode={reviewDialog.mode}
          subOrderId={subOrder.id}
          cooperativeName={subOrder.cooperativeName}
          products={reviewableProducts}
          reviewedProductIds={reviewedIds}
          onOpenChange={(open) =>
            setReviewDialog((prev) => ({ ...prev, open }))
          }
          onReviewed={(productId) => onProductReviewed(subOrder.id, productId)}
        />
      )}
    </>
  )
}

