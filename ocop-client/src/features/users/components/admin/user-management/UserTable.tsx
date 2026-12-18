import { UsersIcon } from 'lucide-react'

import { DataTableShell } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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

// Bảng danh sách người dùng kèm thao tác cấm/mở khóa và phân trang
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
  const tableRows = users.map((user) => {
    const isActive = user.accountStatus === 'ACTIVE'
    const isSuspended = user.accountStatus === 'SUSPENDED'
    const isUpdating = updatingUserIds.includes(user.id)

    return (
      <TableRow
        key={user.id}
        className="odd:bg-background even:bg-muted/30"
      >
        <TableCell className="px-5 py-3.5">
          <div className="flex flex-col overflow-hidden">
            <span className="truncate font-medium text-foreground">{user.fullName}</span>
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
          </div>
        </TableCell>

        <TableCell className="px-5 py-3.5 text-sm text-foreground">
          {user.phone ?? <span className="text-muted-foreground">—</span>}
        </TableCell>

        <TableCell className="px-5 py-3.5">
          <UserRoleBadge role={user.role} />
        </TableCell>

        <TableCell className="px-5 py-3.5">
          <UserStatusBadge status={user.accountStatus} />
        </TableCell>

        <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
          {formatDate(user.createdAt)}
        </TableCell>

        <TableCell className="px-5 py-3.5 text-center">
          {isActive && (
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
          )}

          {isSuspended && (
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
          )}

          {!isActive && !isSuspended && (
            <span className="text-xs text-muted-foreground">
              Duyệt tại hồ sơ HTX
            </span>
          )}
        </TableCell>
      </TableRow>
    )
  })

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
      <Table className="table-fixed">
        <TableHeader className="sticky top-0 z-10 bg-muted">
          <TableRow>
            <TableHead className="w-[28%] px-5 py-4 font-medium">Người dùng</TableHead>
            <TableHead className="w-[15%] px-5 py-4 font-medium">Số điện thoại</TableHead>
            <TableHead className="w-[14%] px-5 py-4 font-medium">Vai trò</TableHead>
            <TableHead className="w-[15%] px-5 py-4 font-medium">Trạng thái</TableHead>
            <TableHead className="w-[13%] px-5 py-4 font-medium">Ngày tạo</TableHead>
            <TableHead className="w-[15%] px-5 py-4 text-center font-medium">Thao tác</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{tableRows}</TableBody>
      </Table>
    </DataTableShell>
  )
}
