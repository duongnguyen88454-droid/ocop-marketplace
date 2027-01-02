import { useMemo } from 'react'
import { UsersIcon } from 'lucide-react'

import { DataTableShell, ResponsiveDataTable } from '@/components/data-table'

import type { AdminUserSummary } from '../../../types/user.types'
import { buildAdminUserColumns } from '../../../utils/buildAdminUserColumns'

interface UserTableProps {
  users: AdminUserSummary[]
  isLoading: boolean
  updatingUserIds: string[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onToggleStatus: (user: AdminUserSummary) => void
}

// Bảng danh sách người dùng (tự chuyển thành thẻ trên điện thoại)
export function UserTable({
  users,
  isLoading,
  updatingUserIds,
  page,
  limit,
  total,
  onPageChange,
  onToggleStatus,
}: UserTableProps) {
  const columns = useMemo(
    () => buildAdminUserColumns({ updatingUserIds, onToggleStatus }),
    [onToggleStatus, updatingUserIds],
  )

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={users.length === 0}
      loadingText="Đang tải danh sách người dùng..."
      emptyText="Không tìm thấy người dùng phù hợp"
      emptyIcon={<UsersIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="người dùng"
      onPageChange={onPageChange}
    >
      <ResponsiveDataTable
        columns={columns}
        data={users}
        getRowId={(user) => user.id}
      />
    </DataTableShell>
  )
}
