import type { ReactNode } from 'react'
import { UsersIcon } from 'lucide-react'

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
import { UserPagination } from './UserPagination'
import { UserRoleBadge, UserStatusBadge } from './UserStatusBadge'

interface UserTableProps {
  users: AdminUserSummary[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onToggleStatus: (user: AdminUserSummary) => void
}

// Hiển thị trạng thái trống khi không có người dùng phù hợp
function renderEmptyState() {
  return (
    <div className="flex min-h-[570px] flex-col items-center justify-center gap-2 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <UsersIcon className="size-5" />
      </div>
      <p className="text-sm font-medium text-foreground">
        Không tìm thấy người dùng phù hợp
      </p>
    </div>
  )
}

// Hiển thị khung bảng danh sách người dùng
function renderTableContent(tableRows: ReactNode) {
  return (
    <div className="min-h-[570px] overflow-x-auto">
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
    </div>
  )
}

// Bảng hiển thị danh sách người dùng và thao tác khóa/mở khóa
export function UserTable({
  users,
  page,
  limit,
  total,
  onPageChange,
  onToggleStatus,
}: UserTableProps) {
  const tableRows = users.map((user) => {
    const isActive = user.accountStatus === 'ACTIVE'
    const isSuspended = user.accountStatus === 'SUSPENDED'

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
    <div className="flex flex-col overflow-hidden rounded-lg border border-border">
      {users.length === 0 ? renderEmptyState() : renderTableContent(tableRows)}

      <UserPagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={onPageChange}
      />
    </div>

  )
}
