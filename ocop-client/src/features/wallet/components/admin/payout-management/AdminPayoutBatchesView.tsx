import { Card, CardContent } from '@/components/ui/card'

import { useAdminPayoutBatches } from '../../../hooks/admin/useAdminPayoutBatches'
import { GeneratePayoutDialog } from './GeneratePayoutDialog'
import { PayoutBatchFilterBar } from './PayoutBatchFilterBar'
import { PayoutBatchTable } from './PayoutBatchTable'

// Màn hình điều phối danh sách bảng kê đối soát tuần SOA của Admin (/admin/payout-batches)
export function AdminPayoutBatchesView() {
  const {
    batches,
    total,
    isLoading,
    filter,
    page,
    limit,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleSearch,
    handleResetFilter,
    generateDialog,
  } = useAdminPayoutBatches()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-4 pb-4">
          <header>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Quyết toán tuần HTX
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Chốt kỳ đối soát SOA, xác nhận ủy nhiệm chi hoặc hủy lệnh chưa
              chuyển khoản.
            </p>
          </header>

          <PayoutBatchFilterBar
            filter={filter}
            isLoading={isLoading}
            onKeywordChange={handleKeywordChange}
            onStatusChange={handleStatusChange}
            onSearch={handleSearch}
            onReset={handleResetFilter}
            onGenerateClick={generateDialog.openDialog}
          />

          <PayoutBatchTable
            batches={batches}
            isLoading={isLoading}
            page={page}
            limit={limit}
            total={total}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

      <GeneratePayoutDialog
        open={generateDialog.open}
        periodStart={generateDialog.periodStart}
        periodEnd={generateDialog.periodEnd}
        note={generateDialog.note}
        error={generateDialog.error}
        isSubmitting={generateDialog.isSubmitting}
        result={generateDialog.result}
        onPeriodStartChange={generateDialog.setPeriodStart}
        onPeriodEndChange={generateDialog.setPeriodEnd}
        onNoteChange={generateDialog.setNote}
        onClose={generateDialog.closeDialog}
        onSubmit={() => void generateDialog.handleSubmit()}
      />
    </div>
  )
}

