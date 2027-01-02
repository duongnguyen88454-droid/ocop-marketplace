import { useCallback, useState } from 'react'
import { ExternalLinkIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { REFUND_STATUS_META } from '@/features/payments/utils/refundMeta.util'
import { formatDateTime } from '@/utils'

import { getDispute } from '../../api/disputesApi'
import { useDisputeQuery } from '../../hooks/useDisputesList'
import type { DisputeRoleView } from '../../types/dispute.types'
import {
  formatDisputeVnd,
  getDisputeSubOrderTotal,
} from '../../utils/disputeMeta.util'
import { DisputeReviewActions } from '../admin/DisputeReviewActions'
import { DisputeOrderSummary } from './DisputeOrderSummary'
import { DisputeProgressStepper } from './DisputeProgressStepper'
import { DisputeDecisionBadge, DisputeStatusBadge } from './DisputeStatusBadge'
import { EvidenceGallery } from './EvidenceGallery'

interface DisputeDetailSheetProps {
  id: string
  role: DisputeRoleView
  onClose: () => void
  onChanged: () => void
}

// Khung chi tiết hồ sơ khiếu nại ODR dùng chung cho Admin, Seller HTX và Buyer
export function DisputeDetailSheet({
  id,
  role,
  onClose,
  onChanged,
}: DisputeDetailSheetProps) {
  const [revision, setRevision] = useState(0)
  const load = useCallback(
    (signal: AbortSignal) => getDispute(id, signal),
    [id],
  )
  const { data: item, error } = useDisputeQuery(load, revision)
  const order = item?.subOrder
  const isAdmin = role === 'ADMIN'
  const isBuyer = role === 'BUYER'

  return (
    <Sheet
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <SheetContent side="right" className="w-full gap-0 sm:max-w-xl">
        <SheetHeader className="border-b pr-12">
          <SheetTitle>Chi tiết khiếu nại</SheetTitle>
          <SheetDescription className="break-all">
            Mã hồ sơ {id}
          </SheetDescription>
        </SheetHeader>

        {error ? (
          <div className="space-y-3 p-5">
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRevision((n) => n + 1)}
            >
              Thử lại
            </Button>
          </div>
        ) : !item ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-44 w-full rounded-xl" />
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm wrap-anywhere">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <DisputeStatusBadge status={item.status} />
                <span className="text-xs text-muted-foreground">
                  Gửi lúc {formatDateTime(item.createdAt)}
                </span>
              </div>

              <DisputeProgressStepper status={item.status} />

              <section className="space-y-1.5 rounded-xl bg-muted/50 p-4">
                <div className="flex items-center justify-between gap-3 font-semibold">
                  <span>{order?.orderCode ?? 'Đơn con'}</span>
                  {order && (
                    <span className="shrink-0 text-primary tabular-nums">
                      {formatDisputeVnd(getDisputeSubOrderTotal(order))}
                    </span>
                  )}
                </div>
                {order?.cooperativeName && (
                  <p className="font-medium text-foreground">
                    {order.cooperativeName}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span>Mã lô:</span>
                  {item.batchCode ? (
                    <Link
                      to={`/trace/${encodeURIComponent(item.batchCode)}`}
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      <span>{item.batchCode}</span>
                      <ExternalLinkIcon className="size-3" />
                    </Link>
                  ) : (
                    <span>Không cung cấp</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Đơn con · {item.subOrderId}
                </p>
                {isBuyer && order?.orderId && (
                  <Link
                    to={`/orders/${order.orderId}`}
                    className="inline-flex items-center gap-1 pt-0.5 text-xs font-medium text-primary hover:underline"
                  >
                    <span>Xem chi tiết đơn hàng gốc</span>
                    <ExternalLinkIcon className="size-3" />
                  </Link>
                )}
                {isAdmin && (
                  <p className="text-xs text-muted-foreground">
                    Người mua · {item.buyerId}
                  </p>
                )}
              </section>

              <DisputeOrderSummary item={item} role={role} />

              <section className="space-y-1.5">
                <h3 className="font-semibold text-foreground">
                  Lý do khiếu nại
                </h3>
                <p className="rounded-xl bg-muted/35 p-3 leading-relaxed whitespace-pre-wrap">
                  {item.reason}
                </p>
              </section>

              <EvidenceGallery
                title="Ảnh minh chứng sản phẩm"
                paths={item.evidenceImageUrls}
              />
              <EvidenceGallery
                title="Ảnh chụp trao đổi với HTX"
                paths={item.chatScreenshotUrls}
              />

              {item.decision && (
                <section className="space-y-2 rounded-xl bg-muted/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-foreground">
                      Kết quả phân xử
                    </h3>
                    <DisputeDecisionBadge decision={item.decision} />
                  </div>

                  {item.refundAmount !== null && (
                    <p>
                      Hoàn tiền (không cần trả hàng):{' '}
                      <strong className="text-primary tabular-nums">
                        {formatDisputeVnd(item.refundAmount)}
                      </strong>
                    </p>
                  )}

                  {item.refundStatus && (
                    <p className="text-xs text-muted-foreground">
                      Trạng thái hoàn tiền:{' '}
                      <strong className="text-foreground">
                        {REFUND_STATUS_META[item.refundStatus].label}
                      </strong>
                    </p>
                  )}

                  {item.refundId && (
                    <p className="text-xs text-muted-foreground">
                      Mã phiếu hoàn tiền · {item.refundId}
                    </p>
                  )}

                  {item.adminNote && (
                    <p className="rounded-lg bg-background p-2.5 text-sm whitespace-pre-wrap">
                      {item.adminNote}
                    </p>
                  )}

                  {item.resolvedAt && (
                    <p className="text-xs text-muted-foreground">
                      Chốt phán quyết lúc {formatDateTime(item.resolvedAt)}
                    </p>
                  )}

                  {isAdmin && item.refundId && (
                    <Link
                      className="inline-block font-medium text-primary underline"
                      to="/admin/refunds"
                    >
                      Mở trang Quản lý hoàn tiền
                    </Link>
                  )}
                </section>
              )}
            </div>

            {isAdmin && item.status !== 'RESOLVED' && (
              <SheetFooter className="border-t">
                <DisputeReviewActions
                  item={item}
                  reload={() => {
                    setRevision((n) => n + 1)
                    onChanged()
                  }}
                />
              </SheetFooter>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
