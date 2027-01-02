import { Landmark } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatDate, formatDateTime } from '@/utils'
import type { PayoutBatchDetail } from '../../../types/wallet.types'
import { formatMoney, maskAccount } from '../../../utils/walletFormat'
import { PayoutStatusBadge } from '../../shared/PayoutStatusBadge'
import { PayoutOrdersTable } from './PayoutOrdersTable'

export function PayoutDetailView({ batch }: { batch: PayoutBatchDetail }) {
  const { bankSnapshot: bank, ledgerItems } = batch
  return (
    <>
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold wrap-anywhere">
            Bảng kê {batch.statementCode}
          </h1>
          <PayoutStatusBadge status={batch.status} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Kỳ đối soát {formatDate(batch.periodStart)} –{' '}
          {formatDate(batch.periodEnd)}
        </p>
      </header>
      <Card className="grid min-w-0 grid-cols-1 gap-4 p-5 shadow-xs ring-border @min-[46rem]:grid-cols-3">
        <div>
          <p className="text-muted-foreground">Tổng tiền đối soát</p>
          <strong className="mt-1 block text-2xl text-primary tabular-nums">
            {formatMoney(batch.totalAmount)}
          </strong>
        </div>
        <div className="space-y-1 wrap-anywhere">
          <p className="flex items-center gap-2 text-muted-foreground">
            <Landmark className="size-4" />
            Tài khoản khi lập bảng kê
          </p>
          <p className="font-semibold">
            {bank.bankName} · {maskAccount(bank.bankAccountNumber)}
          </p>
          <p className="text-xs text-muted-foreground">
            {bank.bankAccountHolder}
          </p>
        </div>
        <div className="space-y-1 wrap-anywhere">
          <p className="text-muted-foreground">
            {batch.paidAt ? 'Đã chuyển tiền lúc' : 'Lập bảng kê lúc'}
          </p>
          <p className="font-medium">
            {formatDateTime(batch.paidAt ?? batch.createdAt)}
          </p>
          {batch.bankRef && (
            <p className="text-xs text-muted-foreground">
              Mã chuyển khoản · {batch.bankRef}
            </p>
          )}
        </div>
        {batch.note && (
          <p className="col-span-full border-t pt-3 wrap-anywhere text-muted-foreground">
            {batch.note}
          </p>
        )}
      </Card>
      <PayoutOrdersTable orders={ledgerItems} />
    </>
  )
}
