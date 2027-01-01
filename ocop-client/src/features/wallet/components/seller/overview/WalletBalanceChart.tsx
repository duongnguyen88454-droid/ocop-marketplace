import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type {
  SellerWallet,
  WalletTransaction,
} from '../../../types/wallet.types'
import { formatDate } from '@/utils'
import { dailyBalances } from '../../../utils/walletActivity'
import { balanceConfig, balanceKeys } from '../../../utils/walletChart'
import { BalanceAreaChart } from './BalanceAreaChart'

const periods = [7, 14, 30]
const periodOptions = periods.map((days) => (
  <TabsTrigger
    key={days}
    value={days}
    className="px-2.5 text-xs data-active:bg-card data-active:text-primary"
  >
    {days} ngày
  </TabsTrigger>
))
const legend = balanceKeys.map((key) => (
  <span className="inline-flex items-center gap-1.5" key={key}>
    <span
      className="size-2 rounded-full"
      style={{ background: balanceConfig[key].color }}
    />
    {balanceConfig[key].label}
  </span>
))

export function WalletBalanceChart({
  transactions,
  wallet,
}: {
  wallet: SellerWallet
  transactions: WalletTransaction[]
}) {
  const [period, setPeriod] = useState(14)
  const points = dailyBalances(transactions, period, wallet)
  return (
    <Card className="min-w-0 gap-4 p-5 shadow-xs ring-border">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-base font-semibold">
          Biến động số dư
        </h2>
        <Tabs
          value={period}
          onValueChange={(value) => setPeriod(Number(value))}
        >
          <TabsList aria-label="Khoảng thời gian thống kê">
            {periodOptions}
          </TabsList>
        </Tabs>
      </div>
      {points.length ? (
        <>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {legend}
            <span className="ml-auto">
              {formatDate(points[0].date)} –{' '}
              {formatDate(points[points.length - 1].date)}
            </span>
          </div>
          <BalanceAreaChart points={points} />
        </>
      ) : (
        <p>Chưa có giao dịch trong ví.</p>
      )}
    </Card>
  )
}
