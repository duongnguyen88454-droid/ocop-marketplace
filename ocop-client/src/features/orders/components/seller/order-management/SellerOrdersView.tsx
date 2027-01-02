import { useState } from 'react'

import { Card, CardContent } from '@/components/ui/card'

import { useSellerOrders } from '../../../hooks/seller/useSellerOrders'
import type { SubOrder } from '../../../types/order.types'
import { RejectSubOrderDialog } from './RejectSubOrderDialog'
import { SellerOrderDetailDialog } from './SellerOrderDetailDialog'
import { SellerOrderFilterBar } from './SellerOrderFilterBar'
import { SellerOrdersTable } from './SellerOrdersTable'

// Thành phần chính quản lý danh sách, xác nhận và từ chối đơn hàng sỉ của HTX
export function SellerOrdersView() {
  const {
    orders,
    total,
    page,
    limit,
    isLoading,
    processingIds,
    filter,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleSearch,
    handleResetFilter,
    handleConfirmOrder,
    handleRejectOrder,
  } = useSellerOrders()

  const [detailId, setDetailId] = useState<string | null>(null)
  const detailOrder = orders.find((order) => order.id === detailId) ?? null
  const [rejectTarget, setRejectTarget] = useState<SubOrder | null>(null)

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-2.5 pb-4">
          <SellerOrderFilterBar
            filter={filter}
            isLoading={isLoading}
            onKeywordChange={handleKeywordChange}
            onStatusChange={handleStatusChange}
            onSearch={handleSearch}
            onReset={handleResetFilter}
          />

          <SellerOrdersTable
            orders={orders}
            isLoading={isLoading}
            processingIds={processingIds}
            page={page}
            limit={limit}
            total={total}
            onPageChange={setPage}
            onViewDetail={(order) => setDetailId(order.id)}
            onConfirm={(order) => void handleConfirmOrder(order.id)}
            onOpenReject={setRejectTarget}
          />
        </CardContent>
      </Card>

      <SellerOrderDetailDialog
        order={detailOrder}
        isProcessing={
          detailOrder ? processingIds.includes(detailOrder.id) : false
        }
        onClose={() => setDetailId(null)}
        onConfirm={(order) => handleConfirmOrder(order.id)}
        onOpenReject={setRejectTarget}
      />

      <RejectSubOrderDialog
        order={rejectTarget}
        isSubmitting={
          rejectTarget ? processingIds.includes(rejectTarget.id) : false
        }
        onClose={() => setRejectTarget(null)}
        onSubmit={handleRejectOrder}
      />
    </div>
  )
}
