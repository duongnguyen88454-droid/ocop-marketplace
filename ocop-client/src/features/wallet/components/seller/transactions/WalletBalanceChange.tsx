import type { WalletActivity } from '../../../types/wallet.types'
import { bucketLabels, formatMoney } from '../../../utils/walletFormat'

export function WalletBalanceChange({
  entries,
}: Pick<WalletActivity, 'entries'>) {
  const changes = entries.map(({ id, bucket, amount, balanceAfter }) => (
    <div
      key={id}
      className="grid items-center gap-3 py-3 @min-[36rem]:grid-cols-[1fr_2fr]"
    >
      <div className="flex items-center justify-between gap-1 @min-[36rem]:flex-col @min-[36rem]:items-start">
        <span className="font-medium">{bucketLabels[bucket]}</span>
        <span className={amount > 0 ? 'text-primary' : 'text-destructive'}>
          {amount > 0 ? '+' : ''}
          {formatMoney(amount)}
        </span>
      </div>
      <dl className="grid grid-cols-2 divide-x">
        <div className="grid gap-1 pr-2 @min-[36rem]:pl-4">
          <dt className="text-xs text-muted-foreground">Số dư trước</dt>
          <dd>{formatMoney(balanceAfter - amount)}</dd>
        </div>
        <div className="grid gap-1 pl-3 @min-[36rem]:pl-6">
          <dt className="text-xs text-muted-foreground">Số dư sau</dt>
          <dd className="font-semibold">{formatMoney(balanceAfter)}</dd>
        </div>
      </dl>
    </div>
  ))

  return (
    <div className="mb-3 max-w-2xl divide-y rounded-lg border bg-card px-3 text-sm tabular-nums @min-[42rem]:ml-14 @min-[42rem]:px-5">
      {changes}
    </div>
  )
}
