import { useRef } from 'react'
import { PaginationBar } from '@/components/common'
import { Card } from '@/components/ui/card'
import type { PayoutBatchDetail } from '../../../types/wallet.types'
import { useWalletFilters } from '../../../hooks/useWalletFilters'
import { WalletEmptyState } from '../WalletEmptyState'
import { WalletFilterBar } from '../WalletFilterBar'
import { PayoutOrderRow } from './PayoutOrderRow'

const limit = 10

export function PayoutOrdersTable({
  orders,
}: {
  orders: PayoutBatchDetail['ledgerItems']
}) {
  const { page, setPage, controls, matches } = useWalletFilters()
  const header = useRef<HTMLHeadingElement>(null)
  const filtered = orders.filter((item) =>
    matches(item.orderCode ?? item.subOrderId, {}),
  )
  const start = (page - 1) * limit
  const rows = filtered
    .slice(start, start + limit)
    .map((order, index) => (
      <PayoutOrderRow
        key={order.subOrderId}
        order={order}
        number={start + index + 1}
      />
    ))
  function changePage(next: number) {
    setPage(next)
    header.current?.focus({ preventScroll: true })
    header.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <Card className="min-w-0 gap-0 p-0 shadow-xs ring-border">
      <div className="flex flex-col gap-3 p-5 @min-[44rem]:flex-row @min-[44rem]:items-center">
        <h2
          ref={header}
          tabIndex={-1}
          className="scroll-mt-24 text-base font-semibold outline-none md:scroll-mt-8"
        >
          Đơn hàng đã giải ngân{' '}
          <span className="text-sm font-normal text-muted-foreground">
            ({orders.length})
          </span>
        </h2>
        <WalletFilterBar
          controls={controls}
          placeholder="Tìm mã đơn hàng…"
          options={[]}
        />
      </div>
      {!orders.length ? (
        <p className="px-5 pb-6 text-muted-foreground">
          Bảng kê này chưa có đơn hàng.
        </p>
      ) : !filtered.length ? (
        <WalletEmptyState label="đơn hàng" onReset={controls.reset} />
      ) : (
        <>
          <div className="hidden grid-cols-[3rem_minmax(0,1fr)_12rem] gap-4 bg-muted/60 px-5 py-3 text-sm font-medium text-muted-foreground @min-[36rem]:grid">
            <span>STT</span>
            <span>Mã đơn hàng</span>
            <span className="text-right">Tiền giải ngân</span>
          </div>
          <ol className="divide-y divide-border/70" start={start + 1}>
            {rows}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3">
            <p aria-live="polite" className="text-xs text-muted-foreground">
              Hiển thị {start + 1}–{start + rows.length} trên {filtered.length}{' '}
              đơn hàng
            </p>
            <PaginationBar
              currentPage={page}
              totalPages={Math.ceil(filtered.length / limit)}
              onPageChange={changePage}
              ariaLabel="Phân trang đơn đối soát"
            />
          </div>
        </>
      )}
    </Card>
  )
}
