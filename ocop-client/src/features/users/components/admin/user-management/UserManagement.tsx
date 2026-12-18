import { Card, CardContent } from '@/components/ui/card'

import { useAdminUsers } from '../../../hooks/useAdminUsers'
import { UserFiltersBar } from './UserFiltersBar'
import { UserTable } from './UserTable'

// Thành phần chính quản lý danh sách, bộ lọc và thao tác người dùng của quản trị viên
export function UserManagement() {
  const {
    paginatedUsers,
    totalFiltered,
    isLoading,
    updatingUserIds,
    filter,
    page,
    limit,
    setPage,
    handleKeywordChange,
    handleRoleChange,
    handleStatusChange,
    handleSearch,
    handleResetFilter,
    handleToggleStatus,
  } = useAdminUsers()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-2.5 pb-4">
          <UserFiltersBar
            filter={filter}
            isLoading={isLoading}
            onKeywordChange={handleKeywordChange}
            onRoleChange={handleRoleChange}
            onStatusChange={handleStatusChange}
            onSearch={handleSearch}
            onReset={handleResetFilter}
          />
          <UserTable
            users={paginatedUsers}
            isLoading={isLoading}
            updatingUserIds={updatingUserIds}
            page={page}
            limit={limit}
            total={totalFiltered}
            onPageChange={setPage}
            onToggleStatus={handleToggleStatus}
          />
        </CardContent>
      </Card>
    </div>
  )
}
