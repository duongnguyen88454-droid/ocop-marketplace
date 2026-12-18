import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import type { AccountStatus } from '@/features/auth'
import { getApiErrorMessage } from '@/utils'

import { getAdminUsers, updateAdminUserStatus } from '../api/adminUsersApi'
import type {
  AdminUsersFilter,
  AdminUserSummary,
  ManagedUserRole,
} from '../types/user.types'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminUsersFilter = {
  keyword: '',
  role: 'ALL',
  status: 'ALL',
}

// Hook quản lý trạng thái danh sách người dùng và kết nối API quản trị người dùng
export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUserSummary[]>([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState<AdminUsersFilter>(INITIAL_FILTER)
  const [appliedFilter, setAppliedFilter] =
    useState<AdminUsersFilter>(INITIAL_FILTER)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState('')
  const [updatingUserIds, setUpdatingUserIds] = useState<string[]>([])

  const requestKey = JSON.stringify({
    keyword: appliedFilter.keyword,
    role: appliedFilter.role,
    status: appliedFilter.status,
    page,
    reloadKey,
  })
  const isLoading = loadedKey !== requestKey

  // Gọi GET /admin/users khi người dùng bấm Tìm kiếm, Xóa lọc hoặc chuyển trang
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
        if (!cancelled) {
          setLoadedKey(requestKey)
        }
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
    page,
    reloadKey,
    requestKey,
  ])

  // Cập nhật từ khóa đang nhập (chưa gọi API cho đến khi bấm Tìm kiếm)
  const handleKeywordChange = (keyword: string) => {
    setFilter((prev) => ({ ...prev, keyword }))
  }

  // Cập nhật vai trò đang chọn (chưa gọi API cho đến khi bấm Tìm kiếm)
  const handleRoleChange = (role: ManagedUserRole | 'ALL') => {
    setFilter((prev) => ({ ...prev, role }))
  }

  // Cập nhật trạng thái đang chọn (chưa gọi API cho đến khi bấm Tìm kiếm)
  const handleStatusChange = (status: AccountStatus | 'ALL') => {
    setFilter((prev) => ({ ...prev, status }))
  }

  // Áp dụng bộ lọc hiện tại và gọi API GET /admin/users
  const handleSearch = () => {
    setAppliedFilter({ ...filter, keyword: filter.keyword.trim() })
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }

  // Xóa toàn bộ bộ lọc về mặc định và gọi lại API từ trang 1
  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setAppliedFilter(INITIAL_FILTER)
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }

  // Optimistic UI: đổi trạng thái ngay tại 0ms, nếu API lỗi thì hoàn tác (rollback)
  const handleToggleStatus = async (targetUser: AdminUserSummary) => {
    if (updatingUserIds.includes(targetUser.id)) return

    const previousStatus = targetUser.accountStatus
    const nextStatus: 'ACTIVE' | 'SUSPENDED' =
      previousStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'

    setUpdatingUserIds((prev) => [...prev, targetUser.id])
    setUsers((prev) =>
      prev.map((item) =>
        item.id === targetUser.id ? { ...item, accountStatus: nextStatus } : item,
      ),
    )

    try {
      const updated = await updateAdminUserStatus(targetUser.id, nextStatus)

      setUsers((prev) =>
        prev.map((item) =>
          item.id === updated.id
            ? { ...item, accountStatus: updated.accountStatus }
            : item,
        ),
      )

      if (updated.accountStatus === 'SUSPENDED') {
        toast.success(`Đã cấm tài khoản ${targetUser.fullName}.`)
      } else {
        toast.success(`Đã mở khóa tài khoản ${targetUser.fullName}.`)
      }
    } catch (error) {
      setUsers((prev) =>
        prev.map((item) =>
          item.id === targetUser.id
            ? { ...item, accountStatus: previousStatus }
            : item,
        ),
      )
      toast.error(
        getApiErrorMessage(error, 'Không thể cập nhật trạng thái tài khoản.'),
      )
    } finally {
      setUpdatingUserIds((prev) => prev.filter((id) => id !== targetUser.id))
    }
  }

  return {
    paginatedUsers: users,
    totalFiltered: total,
    isLoading,
    updatingUserIds,
    filter,
    page,
    limit: PAGE_LIMIT,
    setPage,
    handleKeywordChange,
    handleRoleChange,
    handleStatusChange,
    handleSearch,
    handleResetFilter,
    handleToggleStatus,
  }
}
