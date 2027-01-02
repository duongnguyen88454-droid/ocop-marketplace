import { getHtxWallet } from '../../api/walletApi'
import { loadTransactions } from '../../api/walletHistory'
import { useWalletQuery } from '../../hooks/useWalletQuery'
import { BankAccountCard } from './bank-account/BankAccountCard'
import { WalletStatsBar } from './overview/WalletStatsBar'
import { WalletBalanceChart } from './overview/WalletBalanceChart'
import { WeeklyPayoutsCard } from './payout-batches/WeeklyPayoutsCard'
import { WalletHistoryView } from './transactions/WalletHistoryView'
import { WalletQueryState } from './WalletQueryState'

export function WalletDashboardView() {
  const overview = useWalletQuery(getHtxWallet, 'Không tải được tổng quan ví.')
  const history = useWalletQuery(
    loadTransactions,
    'Không tải được lịch sử giao dịch.',
  )
  const wallet = overview.data

  return (
    <>
      <section
        aria-label="Tổng quan ví"
        className="grid gap-4 @min-[34rem]:grid-cols-2 @min-[56rem]:grid-cols-[1fr_1fr_1.16fr]"
      >
        {wallet ? (
          <>
            <WalletStatsBar wallet={wallet} />
            <BankAccountCard
              account={wallet.bankAccount}
              onSaved={(bankAccount) =>
                overview.setData({ ...wallet, bankAccount })
              }
            />
          </>
        ) : (
          <div className="col-span-full">
            <WalletQueryState
              error={overview.error}
              retry={overview.retry}
              className="h-40"
            />
          </div>
        )}
      </section>
      <div className="grid min-w-0 gap-4 @min-[55rem]:grid-cols-[minmax(0,1.65fr)_minmax(22rem,1fr)]">
        {history.data && wallet ? (
          <WalletBalanceChart transactions={history.data} wallet={wallet} />
        ) : (
          <WalletQueryState
            {...(!wallet ? overview : history)}
            className="h-88"
          />
        )}
        <WeeklyPayoutsCard />
      </div>
      {history.data ? (
        <WalletHistoryView transactions={history.data} />
      ) : (
        <WalletQueryState error={history.error} retry={history.retry} />
      )}
    </>
  )
}
