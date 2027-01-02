import { Activity } from 'react'
import { useSearchParams } from 'react-router'
import { PayoutsView } from './payout-batches/PayoutsView'
import { WalletDashboardView } from './WalletDashboardView'

export function SellerWalletView() {
  const [params] = useSearchParams()
  const history = params.get('view') === 'payouts'
  const batchId = params.get('batch')
  const showPayouts = history || batchId !== null

  return (
    <div className="min-h-full flex-1 bg-card">
      <div className="@container mx-auto grid w-full max-w-[1540px] gap-5 p-4 lg:gap-6 lg:p-7">
        {showPayouts && <PayoutsView batchId={batchId} history={history} />}
        <Activity mode={showPayouts ? 'hidden' : 'visible'}>
          <WalletDashboardView />
        </Activity>
      </div>
    </div>
  )
}
