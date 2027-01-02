import { CheckIcon, EyeIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { SubOrder } from '../../../types/order.types'

interface SellerOrderRowActionsProps {
  order: SubOrder
  isProcessing: boolean
  onViewDetail: (order: SubOrder) => void
  onConfirm: (order: SubOrder) => void
  onOpenReject: (order: SubOrder) => void
}

// Cụm nút thao tác cho từng đơn hàng con của HTX (Chi tiết, Xác nhận, Từ chối)
export function SellerOrderRowActions({
  order,
  isProcessing,
  onViewDetail,
  onConfirm,
  onOpenReject,
}: SellerOrderRowActionsProps) {
  const isPending = order.orderStatus === 'PENDING'

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5 @[48rem]:justify-center">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onViewDetail(order)}
        className="gap-1"
      >
        <EyeIcon className="size-3.5" />
        <span>Chi tiết</span>
      </Button>

      {isPending && (
        <>
          <Button
            type="button"
            size="sm"
            disabled={isProcessing}
            onClick={() => onConfirm(order)}
            className="gap-1"
          >
            <CheckIcon className="size-3.5" />
            <span>Xác nhận</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isProcessing}
            onClick={() => onOpenReject(order)}
            className="gap-1 text-destructive hover:text-destructive"
          >
            <XIcon className="size-3.5" />
            <span>Từ chối</span>
          </Button>
        </>
      )}
    </div>
  )
}

