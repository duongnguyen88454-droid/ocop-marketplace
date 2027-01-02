import { useState } from 'react'
import { ArrowLeftIcon, CalendarIcon, PackageIcon } from 'lucide-react'
import { Link } from 'react-router'

import { ListRowsSkeleton } from '@/components/skeletons'
import type { SubOrder } from '@/features/orders/types/order.types'
import { cn } from '@/lib/utils'

import { useBuyerOrderDetail } from '../../../hooks/buyer/useBuyerOrderDetail'
import { CancelOrderDialog, SubOrderCard } from '../shared'
import {
  formatOrderDate,
  formatPriceVnd,
  PAYMENT_STATUS_META,
} from '../../../utils/orderStatusConfig'

interface BuyerOrderDetailDesktopProps {
  orderId?: string
}

// Trang chi tiết Đơn hàng (/orders/:orderId): tái sử dụng SubOrderCard & CancelOrderDialog
export function BuyerOrderDetailDesktop({
  orderId,
}: BuyerOrderDetailDesktopProps) {
  const { order, isLoading, confirmReceived, markProductReviewed, cancelSubOrder } =
    useBuyerOrderDetail(orderId)

  const [cancelTarget, setCancelTarget] = useState<{
    orderId: string
    subOrder: SubOrder
  } | null>(null)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-5">
        <ListRowsSkeleton rows={3} />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <div className="rounded-xl bg-card p-8 shadow-xs">
          <h1 className="text-lg font-semibold text-foreground">
            Không tìm thấy đơn hàng #{orderId}
          </h1>
          <Link
            to="/orders"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Quay lại danh sách đơn hàng
          </Link>
        </div>
      </div>
    )
  }

  const subOrders = order.subOrders ?? []
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus]

  const subOrderCards = subOrders.map((sub) => (
    <div key={sub.id} className="rounded-xl bg-card p-2 shadow-xs">
      <SubOrderCard
        orderId={order.id}
        subOrder={sub}
        onConfirmReceived={confirmReceived}
        onProductReviewed={markProductReviewed}
        onRequestCancel={(targetOrderId, targetSub) =>
          setCancelTarget({ orderId: targetOrderId, subOrder: targetSub })
        }
      />
    </div>
  ))

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-5">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeftIcon className="size-4" />
        <span>Quay lại đơn hàng của tôi</span>
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card px-5 py-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-base font-bold text-foreground tabular-nums">
              <PackageIcon className="size-4 text-primary" />
              <span>#{order.id}</span>
            </span>
            <span className="text-xs text-muted-foreground">
              · {subOrders.length} HTX
            </span>
            <span
              className={cn(
                'text-xs font-semibold',
                paymentMeta.textClassName,
              )}
            >
              · {paymentMeta.label}
            </span>
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarIcon className="size-3.5" />
            <span>Đặt lúc {formatOrderDate(order.createdAt)}</span>
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs text-muted-foreground">Tổng giá trị đơn hàng</p>
          <p className="text-lg font-bold text-primary tabular-nums">
            {formatPriceVnd(order.totalAmount)}
          </p>
        </div>
        {(order.paymentStatus === 'PENDING' || order.paymentStatus === 'UNPAID') && (
          <Link className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" to={'/checkout/payment/' + order.id}>
            Tiếp tục thanh toán
          </Link>
        )}
      </header>

      <div className="space-y-3">{subOrderCards}</div>

      <CancelOrderDialog
        target={cancelTarget}
        paymentStatus={order.paymentStatus}
        onClose={() => setCancelTarget(null)}
        onConfirm={cancelSubOrder}
      />
    </div>
  )
}

