import {
  ArrowUpRight,
  LockKeyholeOpen,
  Minus,
  Plus,
  Landmark,
  Undo2,
} from 'lucide-react'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import type { WalletActivity } from '../../../types/wallet.types'
import { walletTime } from '../../../utils/walletActivity'
import { WalletBalanceChange } from './WalletBalanceChange'
import {
  bucketLabels,
  entryLabels,
  formatMoney,
} from '../../../utils/walletFormat'

const icons = {
  ESCROW_CREDIT: ArrowUpRight,
  ESCROW_RELEASE: LockKeyholeOpen,
  ESCROW_REFUND_DEDUCT: Undo2,
  PAYOUT_HOLD: Landmark,
  PAYOUT_REVERSAL: Undo2,
}

export function WalletActivityRow({ activity }: { activity: WalletActivity }) {
  const { entry, entries } = activity
  const transfer = entries.length === 2
  const incoming = entry.amount > 0
  const Icon = icons[entry.entryType]
  const bucket = transfer
    ? 'Từ tạm giữ sang khả dụng'
    : bucketLabels[entry.bucket]
  const tone = transfer
    ? 'bg-sky-50 text-sky-700'
    : incoming
      ? 'bg-secondary text-primary'
      : 'bg-orange-50 text-orange-700'
  const amount = transfer
    ? formatMoney(Math.abs(entry.amount))
    : (incoming ? '+' : '') + formatMoney(entry.amount)
  return (
    <div role="listitem">
      <details className="group/row">
        <summary className="cursor-pointer list-none rounded-lg hover:bg-secondary/30 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
          <Item className="flex-nowrap gap-1.5 border-0 px-0 py-3 @min-[23rem]:gap-3 @min-[42rem]:px-2">
            <ItemMedia
              className={'size-7 rounded-full @min-[22rem]:size-9 ' + tone}
            >
              <Icon className="size-4" />
            </ItemMedia>
            <ItemContent className="min-w-0 gap-0.5">
              <ItemTitle className="line-clamp-none w-auto wrap-anywhere font-semibold">
                {entryLabels[entry.entryType]}
              </ItemTitle>
              <span className="text-xs wrap-anywhere text-muted-foreground">
                {entry.note}
              </span>
              <span className="text-xs text-muted-foreground @min-[42rem]:hidden">
                {walletTime(entry.createdAt)} · {bucket}
              </span>
            </ItemContent>
            <span className="hidden w-14 text-sm text-muted-foreground tabular-nums @min-[42rem]:block">
              {walletTime(entry.createdAt)}
            </span>
            <span className="hidden w-[25%] text-sm text-muted-foreground @min-[42rem]:block">
              {bucket}
            </span>
            <span
              className={
                'shrink-0 text-right font-semibold tabular-nums @min-[42rem]:w-36 ' +
                (transfer
                  ? 'text-foreground'
                  : incoming
                    ? 'text-primary'
                    : 'text-destructive')
              }
            >
              {amount}
            </span>
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground group-open/row:bg-secondary group-open/row:text-primary"
            >
              <Plus className="size-4 group-open/row:hidden" />
              <Minus className="hidden size-4 group-open/row:block" />
            </span>
          </Item>
        </summary>
        <WalletBalanceChange entries={entries} />
      </details>
    </div>
  )
}
