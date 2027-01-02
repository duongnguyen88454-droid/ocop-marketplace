import { Copy } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import type { PayoutBatchDetail } from '../../../types/wallet.types'
import { formatMoney } from '../../../utils/walletFormat'

export function PayoutOrderRow({
  order,
  number,
}: {
  order: PayoutBatchDetail['ledgerItems'][number]
  number: number
}) {
  const code = order.orderCode ?? order.subOrderId
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      toast.success('Đã sao chép mã đơn hàng')
    } catch {
      toast.error('Không thể sao chép tự động. Bạn có thể chọn mã để sao chép.')
    }
  }
  return (
    <li className="grid min-w-0 grid-cols-1 items-center gap-1 px-5 py-3 tabular-nums hover:bg-secondary/20 @min-[36rem]:grid-cols-[3rem_minmax(0,1fr)_12rem] @min-[36rem]:gap-4">
      <span className="hidden text-muted-foreground @min-[36rem]:block">
        {number}
      </span>
      <div className="flex min-w-0 items-center justify-between gap-2 @min-[36rem]:justify-start">
        <span className="min-w-0 font-medium wrap-anywhere select-all">
          {code}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-primary"
          aria-label={'Sao chép mã đơn ' + code}
          title="Sao chép mã đơn"
          onClick={() => void copyCode()}
        >
          <Copy className="size-3.5" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1 @min-[36rem]:justify-end">
        <span className="text-xs text-muted-foreground @min-[36rem]:hidden">
          Tiền giải ngân
        </span>
        <span className="font-semibold text-primary">
          {formatMoney(order.releasedAmount)}
        </span>
      </div>
    </li>
  )
}
