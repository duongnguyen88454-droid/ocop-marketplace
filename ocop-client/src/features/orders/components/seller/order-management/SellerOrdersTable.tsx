import { useMemo } from 'react'
import { ClipboardListIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { SubOrder } from '../../../types/order.types'
import { buildSellerOrderColumns } from '../../../utils/buildSellerOrderColumns'

interface SellerOrdersTableProps {
  orders: SubOrder[]
  isLoading: boolean
  processingIds: string[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (order: SubOrder) => void
  onConfirm: (order: SubOrder) => void
  onOpenReject: (order: SubOrder) => void
}

// Bảng danh sách đơn hàng con của HTX (tự chuyển thành thẻ trên Mobile)
export function SellerOrdersTable({
  orders,
  isLoading,
  processingIds,
  page,
  limit,
  total,
  onPageChange,
  onViewDetail,
  onConfirm,
  onOpenReject,
}: SellerOrdersTableProps) {
  const columns = useMemo(
    () =>
      buildSellerOrderColumns({
        processingIds,
        onViewDetail,
        onConfirm,
        onOpenReject,
      }),
    [onConfirm, onOpenReject, onViewDetail, processingIds],
  )

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={orders.length === 0}
      loadingText="Đang tải danh sách đơn hàng..."
      emptyText="Chưa có đơn hàng nào phù hợp"
      emptyIcon={<ClipboardListIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="đơn hàng"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={orders}
        getRowId={(order) => order.id}
      />
    </DataTableShell>
  )
}

