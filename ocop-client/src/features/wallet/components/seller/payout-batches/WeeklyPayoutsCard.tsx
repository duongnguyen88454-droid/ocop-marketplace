import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { loadRecentPayouts } from '../../../api/walletHistory'
import { useWalletQuery } from '../../../hooks/useWalletQuery'
import { WalletQueryState } from '../WalletQueryState'
import { PayoutBatchList } from './PayoutBatchList'

export function WeeklyPayoutsCard() {
  const {
    data: batches,
    error,
    retry,
  } = useWalletQuery(loadRecentPayouts, 'Không tải được đối soát tuần.')
  return (
    <Card className="min-w-0 gap-1 px-5 pt-5 pb-2 shadow-xs ring-border">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="text-base font-semibold">Đối soát tuần</h2>
        <Button
          variant="ghost"
          size="sm"
          className="-mr-2 text-primary"
          nativeButton={false}
          render={<Link to="?view=payouts" />}
        >
          Xem tất cả <ArrowRight />
        </Button>
      </div>
      {!batches ? (
        <WalletQueryState error={error} retry={retry} />
      ) : batches.length ? (
        <PayoutBatchList rows={batches} />
      ) : (
        <p className="py-5 text-muted-foreground">Chưa có kỳ đối soát.</p>
      )}
    </Card>
  )
}
