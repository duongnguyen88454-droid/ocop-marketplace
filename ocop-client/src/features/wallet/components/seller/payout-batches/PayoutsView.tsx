import { useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { getHtxPayoutBatchDetail } from '../../../api/walletApi'
import { useWalletQuery } from '../../../hooks/useWalletQuery'
import { WalletQueryState } from '../WalletQueryState'
import { useWalletFilters } from '../../../hooks/useWalletFilters'
import { PayoutDetailView } from './PayoutDetailView'

import { PayoutHistoryView } from './PayoutHistoryView'

const batchIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

export function PayoutsView({
  batchId,
  history,
}: {
  batchId: string | null
  history: boolean
}) {
  const filters = useWalletFilters()
  const back = useRef<HTMLAnchorElement>(null)
  const returnToHistory = history && batchId !== null

  useEffect(() => {
    back.current?.focus({ preventScroll: true })
    back.current?.scrollIntoView({ block: 'start' })
  }, [batchId])

  return (
    <section className="grid min-w-0 grid-cols-1 gap-5">
      <Link
        ref={back}
        to={returnToHistory ? '?view=payouts' : '/seller/wallet'}
        replace
        className="inline-flex w-fit scroll-mt-20 items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-primary focus-visible:outline-primary md:scroll-mt-7"
      >
        <ArrowLeft className="size-4" />
        {returnToHistory
          ? 'Quay lại danh sách đối soát'
          : 'Quay lại Ví & Doanh thu'}
      </Link>
      {batchId !== null ? (
        batchIdPattern.test(batchId) ? (
          <PayoutDetail key={batchId} batchId={batchId} />
        ) : (
          <p role="alert">Không tìm thấy kỳ đối soát này.</p>
        )
      ) : (
        <PayoutHistoryView filters={filters} />
      )}
    </section>
  )
}

function PayoutDetail({ batchId }: { batchId: string }) {
  const load = useCallback(
    (signal: AbortSignal) => getHtxPayoutBatchDetail(batchId, signal),
    [batchId],
  )
  const { data, error, retry } = useWalletQuery(
    load,
    'Không tải được chi tiết kỳ đối soát.',
  )
  return data ? (
    <PayoutDetailView batch={data} />
  ) : (
    <WalletQueryState error={error} retry={retry} />
  )
}
