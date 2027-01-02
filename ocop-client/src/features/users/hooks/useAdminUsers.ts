import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import type { AccountStatus } from '@/features/auth'
import { usePaginatedFilterState } from '@/hooks'
import { getApiErrorMessage } from '@/utils'

import { getAdminUsers } from '../api/adminUsersApi'
import type {
  AdminUsersFilter,
  AdminUserSummary,
  ManagedUserRole,
} from '../types/user.types'
import { useAdminUserStatusToggle } from './useAdminUserStatusToggle'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminUsersFilter = {
  keyword: '',
  role: 'ALL',
  status: 'ALL',
}

// Hook quản lý danh sách & bộ lọc trang Quản lý người dùng (tách mutation sang useAdminUserStatusToggle)
export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUserSummary[]>([])
  const [total, setTotal] = useState(0)

  const paging = usePaginatedFilterState(INITIAL_FILTER)
  const { appliedFilter, page, requestKey, markLoaded } = paging
  const { updatingUserIds, handleToggleStatus } =
    useAdminUserStatusToggle(setUsers)

  useEffect(() => {
    let cancelled = false

    const fetchUsers = async () => {
      try {
        const result = await getAdminUsers({
          keyword: appliedFilter.keyword || undefined,
          role: appliedFilter.role === 'ALL' ? undefined : appliedFilter.role,
          status:
            appliedFilter.status === 'ALL' ? undefined : appliedFilter.status,
          page,
          limit: PAGE_LIMIT,
        })

        if (!cancelled) {
          setUsers(result.items)
          setTotal(result.total)
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải danh sách người dùng.'),
          )
        }
      } finally {
        if (!cancelled) markLoaded(requestKey)
      }
    }

    void fetchUsers()
    return () => {
      cancelled = true
    }
  }, [
    appliedFilter.keyword,
    appliedFilter.role,
    appliedFilter.status,
    markLoaded,
    page,
    requestKey,
  ])

  return {
    paginatedUsers: users,
    totalFiltered: total,
    isLoading: paging.isLoading,
    updatingUserIds,
    filter: paging.filter,
    page: paging.page,
    limit: PAGE_LIMIT,
    setPage: paging.setPage,
    handleKeywordChange: (keyword: string) =>
      paging.setFilterField('keyword', keyword),
    handleRoleChange: (role: ManagedUserRole | 'ALL') =>
      paging.setFilterField('role', role),
    handleStatusChange: (status: AccountStatus | 'ALL') =>
      paging.setFilterField('status', status),
    handleSearch: paging.handleSearch,
    handleResetFilter: paging.handleResetFilter,
    handleToggleStatus,
  }
}
