import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { UsersIcon } from 'lucide-react'

import {
  DataTableShell,
  ResponsiveDataTable,
  type ResponsiveColumnMeta,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/utils'

import type { AdminUserSummary } from '../../../types/user.types'
import { UserRoleBadge, UserStatusBadge } from './UserStatusBadge'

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
  const columns = useMemo<ColumnDef<AdminUserSummary>[]>(
    () => [
      {
        id: 'user',
        header: 'Người dùng',
        meta: {
          headerClassName: 'w-[28%]',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex flex-col overflow-hidden">
              <span className="truncate font-medium text-foreground">
                {user.fullName}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: 'phone',
        header: 'Số điện thoại',
        meta: {
          headerClassName: 'w-[15%]',
          cellClassName: 'text-sm text-foreground',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) =>
          row.original.phone ?? <span className="text-muted-foreground">—</span>,
      },
      {
        accessorKey: 'role',
        header: 'Vai trò',
        meta: {
          headerClassName: 'w-[14%]',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
      },
      {
        accessorKey: 'accountStatus',
        header: 'Trạng thái',
        meta: {
          headerClassName: 'w-[15%]',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => <UserStatusBadge status={row.original.accountStatus} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Ngày tạo',
        meta: {
          headerClassName: 'w-[13%]',
          cellClassName: 'text-sm text-muted-foreground',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: 'actions',
        header: 'Thao tác',
        meta: {
          headerClassName: 'w-[15%] text-center',
          cellClassName: '@[48rem]:text-center',
        } satisfies ResponsiveColumnMeta,
        cell: ({ row }) => {
          const user = row.original
          const isActive = user.accountStatus === 'ACTIVE'
          const isSuspended = user.accountStatus === 'SUSPENDED'
          const isUpdating = updatingUserIds.includes(user.id)

          if (isActive) {
            return (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdating}
                onClick={() => onToggleStatus(user)}
                className="w-20 justify-center gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <span>Cấm</span>
              </Button>
            )
          }

          if (isSuspended) {
            return (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdating}
                onClick={() => onToggleStatus(user)}
                className="w-20 justify-center gap-1.5 border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
              >
                <span>Mở khóa</span>
              </Button>
            )
          }

          return (
            <span className="text-xs text-muted-foreground">
              Duyệt tại hồ sơ HTX
            </span>
          )
        },
      },
    ],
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
