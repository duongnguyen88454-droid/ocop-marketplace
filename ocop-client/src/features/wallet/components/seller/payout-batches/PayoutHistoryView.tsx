import { TablePagination } from '@/components/data-table'
import { Card } from '@/components/ui/card'
import { loadPayoutHistory } from '../../../api/walletHistory'
import { useWalletQuery } from '../../../hooks/useWalletQuery'
import { WalletQueryState } from '../WalletQueryState'
import type { useWalletFilters } from '../../../hooks/useWalletFilters'
import { payoutLabels } from '../../../utils/walletFormat'
import { WalletEmptyState } from '../WalletEmptyState'
import { WalletFilterBar } from '../WalletFilterBar'
import { PayoutBatchList } from './PayoutBatchList'

const options = [
  { key: 'status', label: 'Tất cả trạng thái', labels: payoutLabels },
]
const limit = 8

export function PayoutHistoryView({
  filters,
}: {
  filters: ReturnType<typeof useWalletFilters>
}) {
  const { page, setPage, controls, matches } = filters
  const { data, error, retry } = useWalletQuery(
    loadPayoutHistory,
    'Không tải được danh sách đối soát.',
  )
  const rows = data?.filter(({ statementCode, bankRef, status }) =>
    matches([statementCode, bankRef].join(' '), { status }),
  )
  return (
    <Card className="min-w-0 gap-3 p-5 shadow-xs ring-border">
      <div className="flex flex-col gap-3 @min-[44rem]:flex-row @min-[44rem]:items-center">
        <h1 className="text-xl font-semibold">Đối soát tuần</h1>
        <WalletFilterBar
          controls={controls}
          placeholder="Tìm mã đối soát, mã chuyển khoản…"
          options={options}
        />
      </div>
      {!rows ? (
        <WalletQueryState error={error} retry={retry} />
      ) : !data?.length ? (
        <p className="py-5 text-muted-foreground">Chưa có kỳ đối soát.</p>
      ) : rows.length ? (
        <>
          <PayoutBatchList
            history
            rows={rows.slice((page - 1) * limit, page * limit)}
          />
          {rows.length > limit && (
            <TablePagination
              itemLabel="kỳ đối soát"
              page={page}
              limit={limit}
              total={rows.length}
              onPageChange={setPage}
            />
          )}
        </>
      ) : (
        <WalletEmptyState label="kỳ đối soát" onReset={controls.reset} />
      )}
    </Card>
  )
}
