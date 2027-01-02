import type { ColumnDef } from '@tanstack/react-table'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/utils'

import {
  UserRoleBadge,
  UserStatusBadge,
} from '../components/admin/user-management/UserStatusBadge'
import type { AdminUserSummary } from '../types/user.types'

interface BuildAdminUserColumnsParams {
  updatingUserIds: string[]
  onToggleStatus: (user: AdminUserSummary) => void
}

// Khai báo cấu hình cột cho bảng Quản lý người dùng Admin
export function buildAdminUserColumns({
  updatingUserIds,
  onToggleStatus,
}: BuildAdminUserColumnsParams): ColumnDef<AdminUserSummary>[] {
  return [
    {
      id: 'user',
      header: 'Người dùng',
      meta: { headerClassName: 'w-[28%]' } satisfies ResponsiveColumnMeta,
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
      meta: { headerClassName: 'w-[14%]' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
    },
    {
      accessorKey: 'accountStatus',
      header: 'Trạng thái',
      meta: { headerClassName: 'w-[15%]' } satisfies ResponsiveColumnMeta,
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
        const isUpdating = updatingUserIds.includes(user.id)

        if (user.accountStatus === 'ACTIVE') {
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

        if (user.accountStatus === 'SUSPENDED') {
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
  ]
}

