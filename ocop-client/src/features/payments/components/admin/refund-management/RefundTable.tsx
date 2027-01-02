import { useMemo } from 'react'
import { RotateCcwIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { RefundItem } from '../../../types/refund.types'
import { buildAdminRefundColumns } from '../../../utils/buildAdminRefundColumns'

interface RefundTableProps {
  refunds: RefundItem[]
  isLoading: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onComplete: (refund: RefundItem) => void
}

// Bảng danh sách hàng đợi hoàn tiền Admin
export function RefundTable({
  refunds,
  isLoading,
  page,
  limit,
  total,
  onPageChange,
  onComplete,
}: RefundTableProps) {
  const columns = useMemo(
    () => buildAdminRefundColumns({ onComplete }),
    [onComplete],
  )

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={refunds.length === 0}
      loadingText="Đang tải hàng đợi hoàn tiền..."
      emptyText="Không có phiếu hoàn tiền phù hợp"
      emptyIcon={<RotateCcwIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="phiếu hoàn tiền"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={refunds}
        getRowId={(refund) => refund.id}
      />
    </DataTableShell>
  )
}

