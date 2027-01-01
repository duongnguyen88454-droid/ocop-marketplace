import { TablePagination } from '@/components/data-table'
import { Card } from '@/components/ui/card'
import { ItemGroup } from '@/components/ui/item'
import { useMemo } from 'react'
import type { WalletTransaction } from '../../../types/wallet.types'
import { formatDate } from '@/utils'
import { useWalletFilters } from '../../../hooks/useWalletFilters'
import { groupWalletActivity, walletDay } from '../../../utils/walletActivity'
import { bucketLabels, entryLabels } from '../../../utils/walletFormat'
import { WalletFilterBar } from '../WalletFilterBar'
import { WalletEmptyState } from '../WalletEmptyState'
import { WalletActivityRow } from './WalletActivityRow'

const options = [
  { key: 'bucket', label: 'Tất cả số dư', labels: bucketLabels },
  { key: 'entryType', label: 'Loại giao dịch', labels: entryLabels },
]
const limit = 8

export function WalletHistoryView({
  transactions,
}: {
  transactions: WalletTransaction[]
}) {
  const activities = useMemo(
    () => groupWalletActivity(transactions),
    [transactions],
  )
  const { page, setPage, matches, controls } = useWalletFilters()
  const filtered = activities.filter(({ entries }) =>
    entries.some(({ entryType, bucket, note }) =>
      matches([note, entryLabels[entryType]].join(' '), { entryType, bucket }),
    ),
  )
  const visible = filtered.slice((page - 1) * limit, page * limit)
  const dates = new Map<string, typeof visible>()
  for (const activity of visible) {
    const date = walletDay(activity.entry.createdAt)
    const rows = dates.get(date)
    if (rows) rows.push(activity)
    else dates.set(date, [activity])
  }
  const sections = Array.from(dates, ([date, activities]) => {
    const rows = activities.map((activity) => (
      <WalletActivityRow key={activity.entry.id} activity={activity} />
    ))
    return (
      <section key={date}>
        <h3 className="flex items-center gap-3 text-xs font-semibold text-muted-foreground after:h-px after:flex-1 after:bg-border">
          <time dateTime={date}>{formatDate(date)}</time>
        </h3>
        <ItemGroup className="gap-0 divide-y divide-border/60">
          {rows}
        </ItemGroup>
      </section>
    )
  })
  return (
    <Card className="@container min-w-0 gap-0 p-0 shadow-xs ring-border">
      <div className="flex flex-col gap-3 p-5 @min-[54rem]:flex-row @min-[54rem]:items-center">
        <h2 className="text-base font-semibold">Lịch sử giao dịch</h2>
        <WalletFilterBar
          controls={controls}
          placeholder="Tìm mã đơn hàng, mã đối soát…"
          options={options}
        />
      </div>
      {!transactions.length ? (
        <p className="px-5 pb-6 text-muted-foreground">
          Chưa có giao dịch trong ví.
        </p>
      ) : filtered.length ? (
        <>
          <div className="grid gap-2 px-5 pb-2">{sections}</div>
          <TablePagination
            page={page}
            limit={limit}
            total={filtered.length}
            itemLabel="giao dịch"
            onPageChange={setPage}
          />
        </>
      ) : (
        <WalletEmptyState label="giao dịch" onReset={controls.reset} />
      )}
    </Card>
  )
}
