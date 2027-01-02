import { CopyIcon, LandmarkIcon } from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDateTime } from '@/utils'

import type { PayoutBatchDetail } from '../../../types/wallet.types'
import { formatMoney } from '../../../utils/walletFormat'

// Thẻ tổng hợp tiền & STK ngân hàng đầy đủ (không che) để Admin thực hiện chuyển khoản
export function AdminPayoutBankCard({ batch }: { batch: PayoutBatchDetail }) {
  const { bankSnapshot: bank } = batch

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(bank.bankAccountNumber)
      toast.success('Đã sao chép số tài khoản.')
    } catch {
      toast.error('Không thể sao chép số tài khoản.')
    }
  }

  return (
    <Card className="grid grid-cols-1 gap-4 p-5 shadow-xs lg:grid-cols-3">
      <div>
        <p className="text-xs text-muted-foreground">Tổng tiền chi trả</p>
        <p className="mt-1 text-2xl font-bold text-primary tabular-nums">
          {formatMoney(batch.totalAmount)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {batch.paidAt ? 'Đã chuyển lúc' : 'Lập bảng kê lúc'}{' '}
          {formatDateTime(batch.paidAt ?? batch.createdAt)}
        </p>
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <LandmarkIcon className="size-3.5" />
          <span>Tài khoản thụ hưởng (bản chụp SOA)</span>
        </p>
        <p className="text-sm font-semibold text-foreground">{bank.bankName}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-medium text-foreground tabular-nums">
            {bank.bankAccountNumber}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleCopyAccount()}
            className="h-7 gap-1 px-2 text-xs"
          >
            <CopyIcon className="size-3" />
            <span>Sao chép</span>
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {bank.bankAccountHolder}
          {bank.bankBranch ? ` · ${bank.bankBranch}` : ''}
        </p>
      </div>

      <div className="space-y-1 text-sm">
        <p className="text-xs text-muted-foreground">Chứng từ &amp; ghi chú</p>
        <p className="font-medium text-foreground">
          Mã UNC: {batch.bankRef ?? 'Chưa có'}
        </p>
        {batch.note && (
          <p className="text-xs wrap-anywhere text-muted-foreground">
            {batch.note}
          </p>
        )}
      </div>
    </Card>
  )
}

