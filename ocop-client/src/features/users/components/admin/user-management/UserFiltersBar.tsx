import {
  DataTableToolbar,
  type ToolbarSelectFilter,
} from '@/components/data-table'
import type { AccountStatus } from '@/features/auth'

import type {
  AdminUsersFilter,
  ManagedUserRole,
} from '../../../types/user.types'

interface UserFiltersBarProps {
  filter: AdminUsersFilter
  isLoading: boolean
  onKeywordChange: (keyword: string) => void
  onRoleChange: (role: ManagedUserRole | 'ALL') => void
  onStatusChange: (status: AccountStatus | 'ALL') => void
  onSearch: () => void
  onReset: () => void
}

const ROLE_OPTIONS = [
  { value: 'ALL', label: 'Tất cả vai trò' },
  { value: 'BUYER', label: 'Người mua' },
  { value: 'HTX', label: 'Hợp tác xã' },
]

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'INACTIVE', label: 'Chờ duyệt' },
  { value: 'SUSPENDED', label: 'Bị cấm' },
]

// Thanh tìm kiếm và lọc danh sách người dùng (bấm Tìm kiếm hoặc Enter để gọi API)
export function UserFiltersBar({
  filter,
  isLoading,
  onKeywordChange,
  onRoleChange,
  onStatusChange,
  onSearch,
  onReset,
}: UserFiltersBarProps) {
  const filters: ToolbarSelectFilter[] = [
    {
      id: 'role',
      ariaLabel: 'Lọc theo vai trò',
      placeholder: 'Vai trò',
      value: filter.role,
      options: ROLE_OPTIONS,
      onChange: (value) => onRoleChange(value as ManagedUserRole | 'ALL'),
    },
    {
      id: 'status',
      ariaLabel: 'Lọc theo trạng thái',
      placeholder: 'Trạng thái',
      value: filter.status,
      options: STATUS_OPTIONS,
      onChange: (value) => onStatusChange(value as AccountStatus | 'ALL'),
    },
  ]

  return (
    <DataTableToolbar
      keyword={filter.keyword}
      searchPlaceholder="Tìm theo họ tên, email, số điện thoại..."
      onKeywordChange={onKeywordChange}
      filters={filters}
      onSearch={onSearch}
      onReset={onReset}
      isLoading={isLoading}
    />
  )
}
