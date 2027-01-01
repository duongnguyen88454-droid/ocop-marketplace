import { CheckIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import type { SubOrder } from '../../../types/order.types'
import {
  formatOrderDate,
  formatPriceVnd,
  SHIPPING_METHOD_LABELS,
  SUB_ORDER_STATUS_META,
} from '../../../utils/orderStatusConfig'
import { SubOrderItemRow } from '../../shared/SubOrderItemRow'
import { DeliveryCountdown } from '../../shared/DeliveryCountdown'

interface SellerOrderDetailDialogProps {
  order: SubOrder | null
  isProcessing: boolean
  onClose: () => void
  onConfirm: (order: SubOrder) => Promise<void>
  onOpenReject: (order: SubOrder) => void
}

// Dialog xem chi tiết sản phẩm, lô hàng FEFO, phí ship và xác nhận / từ chối đơn con
export function SellerOrderDetailDialog({
  order,
  isProcessing,
  onClose,
  onConfirm,
  onOpenReject,
}: SellerOrderDetailDialogProps) {
  const statusMeta = order ? SUB_ORDER_STATUS_META[order.orderStatus] : null
  const isPending = order?.orderStatus === 'PENDING'

  const itemRows = order
    ? order.items.map((item) => (
        <SubOrderItemRow
          key={`${item.productId}-${item.batchId}`}
          item={item}
        />
      ))
    : []

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[88vh] flex-col sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-mono">
            Đơn hàng {order?.orderCode}
          </DialogTitle>
          <DialogDescription>
            {order ? `Đặt lúc ${formatOrderDate(order.createdAt)}` : ''}
          </DialogDescription>
        </DialogHeader>

        {order && statusMeta && (
          <div className="flex-1 space-y-4 overflow-y-auto py-1 text-sm">
            <div className="grid grid-cols-1 gap-2.5 rounded-xl bg-muted/40 p-3.5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Trạng thái</p>
                <p className={`mt-0.5 font-medium ${statusMeta.textClassName}`}>
                  {statusMeta.label}
                </p>
                <DeliveryCountdown deadline={order.simulatedDeliveryAt} />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Phương thức vận chuyển
                </p>
                <p className="mt-0.5 text-foreground">
                  {SHIPPING_METHOD_LABELS[order.shippingMethod]}
                </p>
              </div>

              {order.trackingCode && (
                <div>
                  <p className="text-xs text-muted-foreground">Mã vận đơn</p>
                  <p className="mt-0.5 font-mono text-foreground">
                    {order.trackingCode}
                  </p>
                </div>
              )}

              {order.rejectReason && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Lý do từ chối</p>
                  <p className="mt-0.5 text-destructive">
                    {order.rejectReason}
                  </p>
                </div>
              )}
            </div>

            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">
                Danh sách sản phẩm &amp; lô xuất FEFO ({order.items.length})
              </p>
              <ul className="divide-y divide-border/60 rounded-xl border border-border/70 px-3.5">
                {itemRows}
              </ul>
            </div>

            <div className="space-y-1.5 rounded-xl bg-muted/40 p-3.5 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Tiền hàng</span>
                <span className="tabular-nums">
                  {formatPriceVnd(order.subTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Phí vận chuyển</span>
                <span className="tabular-nums">
                  {formatPriceVnd(order.shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border/70 pt-2 font-semibold text-foreground">
                <span>Tổng cộng đơn con</span>
                <span className="text-primary tabular-nums">
                  {formatPriceVnd(order.subTotal + order.shippingFee)}
                </span>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>

          {order && isPending && (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isProcessing}
                onClick={() => {
                  onClose()
                  onOpenReject(order)
                }}
                className="gap-1 text-destructive hover:text-destructive"
              >
                <XIcon className="size-4" />
                <span>Từ chối</span>
              </Button>

              <Button
                type="button"
                disabled={isProcessing}
                onClick={async () => {
                  await onConfirm(order)
                  onClose()
                }}
                className="gap-1"
              >
                <CheckIcon className="size-4" />
                <span>Xác nhận đơn</span>
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
