import { useMemo } from 'react'
import { ScaleIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { DisputeItem, DisputeRoleView } from '../../types/dispute.types'
import { buildDisputeColumns } from '../../utils/buildDisputeColumns'

interface DisputeTableProps {
  role: DisputeRoleView
  disputes: DisputeItem[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (dispute: DisputeItem) => void
}

// Bảng danh sách khiếu nại ODR dùng chung cho Admin và Seller HTX
export function DisputeTable({
  role,
  disputes,
  page,
  limit,
  total,
  onPageChange,
  onViewDetail,
}: DisputeTableProps) {
  const columns = useMemo(() => buildDisputeColumns({ role, onViewDetail }), [role, onViewDetail])

  return (
    <DataTableShell
      isLoading={false}
      isEmpty={disputes.length === 0}
      loadingText="Đang tải danh sách khiếu nại..."
      emptyText="Không có khiếu nại phù hợp"
      emptyIcon={<ScaleIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="khiếu nại"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable columns={columns} data={disputes} getRowId={(item) => item.id} />
    </DataTableShell>
  )
}
