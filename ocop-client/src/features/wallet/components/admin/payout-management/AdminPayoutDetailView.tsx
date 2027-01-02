import { ArrowLeftIcon, BanIcon, CheckCircle2Icon } from 'lucide-react'
import { Link } from 'react-router'

import { ListRowsSkeleton } from '@/components/skeletons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate } from '@/utils'

import { useAdminPayoutDetail } from '../../../hooks/admin/useAdminPayoutDetail'
import { PayoutStatusBadge } from '../../shared/PayoutStatusBadge'
import { AdminPayoutBankCard } from './AdminPayoutBankCard'
import { AdminPayoutLedgerTable } from './AdminPayoutLedgerTable'
import { CancelPayoutBatchDialog } from './CancelPayoutBatchDialog'
import { MarkPayoutPaidDialog } from './MarkPayoutPaidDialog'

// Màn hình chi tiết bảng kê đối soát SOA & xử lý chuyển khoản / hủy lệnh cho Admin
export function AdminPayoutDetailView({
  batchId,
}: {
  batchId: string | undefined
}) {
  const {
    detail,
    isLoading,
    error,
    markPaidOpen,
    cancelOpen,
    isMutating,
    setMarkPaidOpen,
    setCancelOpen,
    handleMarkPaid,
    handleCancel,
    reload,
  } = useAdminPayoutDetail(batchId)

  const backLink = (
    <Link
      to="/admin/payout-batches"
      className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
    >
      <ArrowLeftIcon className="size-3.5" />
      <span>Quay lại Danh sách bảng kê</span>
    </Link>
  )

  if (isLoading) {
    return (
      <div className="space-y-4 p-4 sm:p-5">
        {backLink}
        <ListRowsSkeleton rows={4} />
      </div>
    )
  }

  if (error || !detail) {
    return (
      <div className="space-y-4 p-4 sm:p-5">
        {backLink}
        <Card className="space-y-3 p-6 text-center shadow-xs">
          <p className="text-sm text-destructive">
            {error ?? 'Không tìm thấy bảng kê đối soát.'}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={reload}>
            Thử lại
          </Button>
        </Card>
      </div>
    )
  }

  const isPending = detail.status === 'PENDING_TRANSFER'

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {backLink}

      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Bảng kê {detail.statementCode}
            </h1>
            <PayoutStatusBadge status={detail.status} />
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {detail.cooperativeName ?? 'HTX'} · Kỳ{' '}
            {formatDate(detail.periodStart)} – {formatDate(detail.periodEnd)}
          </p>
        </div>

        {isPending && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCancelOpen(true)}
              className="gap-1.5 text-destructive hover:text-destructive"
            >
              <BanIcon className="size-4" />
              <span>Hủy lệnh</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setMarkPaidOpen(true)}
              className="gap-1.5"
            >
              <CheckCircle2Icon className="size-4" />
              <span>Xác nhận đã chuyển</span>
            </Button>
          </div>
        )}
      </header>

      <AdminPayoutBankCard batch={detail} />
      <AdminPayoutLedgerTable items={detail.ledgerItems} />

      <MarkPayoutPaidDialog
        open={markPaidOpen}
        statementCode={detail.statementCode}
        totalAmount={detail.totalAmount}
        isSubmitting={isMutating}
        onClose={() => setMarkPaidOpen(false)}
        onSubmit={(bankRef, note) => void handleMarkPaid(bankRef, note)}
      />

      <CancelPayoutBatchDialog
        open={cancelOpen}
        statementCode={detail.statementCode}
        totalAmount={detail.totalAmount}
        isSubmitting={isMutating}
        onClose={() => setCancelOpen(false)}
        onSubmit={(note) => void handleCancel(note)}
      />
    </div>
  )
}
