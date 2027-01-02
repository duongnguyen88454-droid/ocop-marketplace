import { CalendarDays, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import {
  Item,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { formatDate } from '@/utils'
import type { PayoutBatch } from '../../../types/wallet.types'
import { formatMoney } from '../../../utils/walletFormat'
import { PayoutStatusBadge } from '../../shared/PayoutStatusBadge'

export function PayoutBatchList({
  rows,
  history = false,
}: {
  rows: PayoutBatch[]
  history?: boolean
}) {
  const items = rows.map((row) => (
    <div key={row.id} role="listitem">
      <Item
        render={
          <Link to={`?${history ? 'view=payouts&' : ''}batch=${row.id}`} />
        }
        className="cursor-pointer flex-nowrap gap-2 rounded-none border-0 px-0 py-3 text-left hover:bg-secondary/35"
      >
        <ItemMedia className="hidden size-9 rounded-lg bg-muted/70 text-muted-foreground @min-[21rem]/payout:flex">
          <CalendarDays className="size-4" />
        </ItemMedia>
        <ItemContent className="min-w-0">
          <ItemTitle className="line-clamp-none font-semibold">
            {formatDate(row.periodStart).slice(0, 5)} –{' '}
            {formatDate(row.periodEnd).slice(0, 5)}
          </ItemTitle>
          <span className="text-xs wrap-anywhere text-muted-foreground">
            {row.statementCode}
          </span>
        </ItemContent>
        <div className="flex flex-col items-end gap-1">
          <span className="font-semibold tabular-nums">
            {formatMoney(row.totalAmount)}
          </span>
          <PayoutStatusBadge status={row.status} />
        </div>
        <ChevronRight className="size-4 text-muted-foreground" />
      </Item>
    </div>
  ))
  return (
    <ItemGroup className="@container/payout gap-0 divide-y divide-border/70">
      {items}
    </ItemGroup>
  )
}
