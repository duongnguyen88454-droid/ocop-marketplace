import { Card, CardContent } from '@/components/ui/card'

import { useAdminRefunds } from '../../../hooks/admin/useAdminRefunds'
import { CompleteRefundDialog } from './CompleteRefundDialog'
import { RefundFilterBar } from './RefundFilterBar'
import { RefundTable } from './RefundTable'

// Màn hình điều phối hàng đợi hoàn tiền của Quản trị viên (/admin/refunds)
export function AdminRefundsView() {
  const {
    refunds,
    total,
    isLoading,
    filter,
    page,
    limit,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleReasonChange,
    handleSearch,
    handleResetFilter,
    completeDialog,
  } = useAdminRefunds()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-4 pb-4">
          <header>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Quản lý hoàn tiền
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Theo dõi các phiếu hoàn tiền từ thanh toán trùng, hủy đơn quá hạn
              và khiếu nại ODR.
            </p>
          </header>

          <RefundFilterBar
            filter={filter}
            isLoading={isLoading}
            onKeywordChange={handleKeywordChange}
            onStatusChange={handleStatusChange}
            onReasonChange={handleReasonChange}
            onSearch={handleSearch}
            onReset={handleResetFilter}
          />

          <RefundTable
            refunds={refunds}
            isLoading={isLoading}
            page={page}
            limit={limit}
            total={total}
            onPageChange={setPage}
            onComplete={completeDialog.openDialog}
          />
        </CardContent>
      </Card>

      <CompleteRefundDialog
        refund={completeDialog.selectedRefund}
        refundRef={completeDialog.refundRef}
        adminNote={completeDialog.adminNote}
        error={completeDialog.error}
        isSubmitting={completeDialog.isSubmitting}
        onRefundRefChange={completeDialog.setRefundRef}
        onAdminNoteChange={completeDialog.setAdminNote}
        onClose={completeDialog.closeDialog}
        onSubmit={() => void completeDialog.handleSubmit()}
      />
    </div>
  )
}

