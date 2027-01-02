import { useMemo } from 'react'
import { LandmarkIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { PayoutBatch } from '../../../types/wallet.types'
import { buildAdminPayoutColumns } from '../../../utils/buildAdminPayoutColumns'

interface PayoutBatchTableProps {
  batches: PayoutBatch[]
  isLoading: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
}

// Bảng danh sách bảng kê đối soát tuần SOA phía Admin
export function PayoutBatchTable({
  batches,
  isLoading,
  page,
  limit,
  total,
  onPageChange,
}: PayoutBatchTableProps) {
  const columns = useMemo(() => buildAdminPayoutColumns(), [])

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={batches.length === 0}
      loadingText="Đang tải danh sách bảng kê chi trả..."
      emptyText="Chưa có bảng kê đối soát phù hợp"
      emptyIcon={<LandmarkIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="bảng kê"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={batches}
        getRowId={(batch) => batch.id}
      />
    </DataTableShell>
  )
}

