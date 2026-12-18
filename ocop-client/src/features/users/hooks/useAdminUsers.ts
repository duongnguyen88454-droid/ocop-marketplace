import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import type { AccountStatus } from '@/features/auth'

import { MOCK_ADMIN_USERS } from '../data/mockUsers'
import type { AdminUsersFilter, AdminUserSummary, ManagedUserRole } from '../types/user.types'

const PAGE_LIMIT = 8

const INITIAL_FILTER: AdminUsersFilter = {
  keyword: '',
  role: 'ALL',
  status: 'ALL',
}

// Hook quản lý danh sách, bộ lọc, phân trang và trạng thái người dùng
export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUserSummary[]>(MOCK_ADMIN_USERS)
  const [filter, setFilter] = useState<AdminUsersFilter>(INITIAL_FILTER)
  const [page, setPage] = useState(1)

  // Lọc danh sách người dùng theo từ khóa, vai trò và trạng thái
  //useMemo logic là khi biến phụ thuộc thai đổi nó sẻ có 2 trường hợp
  //1 là nếu giá trị trạng thái không đổi thì nó sẻ dùng lại giá trị đã tính toán trước đó
  //2 là nếu giá trị trạng thái thay đổi thì nó sẻ tính toán lại giá trị
  const filteredUsers = useMemo(() => {
    const query = filter.keyword.trim().toLowerCase()

    return users.filter((user) => {
      if (filter.role !== 'ALL' && user.role !== filter.role) return false
      if (filter.status !== 'ALL' && user.accountStatus !== filter.status) return false

      if (!query) return true
      return (
        user.fullName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        (user.phone?.toLowerCase().includes(query) ?? false)
      )
    })
  }, [users, filter])

  // Cắt danh sách người dùng đã lọc theo trang hiện tại
  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * PAGE_LIMIT
    return filteredUsers.slice(start, start + PAGE_LIMIT)
  }, [filteredUsers, page])

  // Cập nhật từ khóa tìm kiếm và đưa về trang 1
  const handleKeywordChange = (keyword: string) => {
    setFilter((prev) => ({ ...prev, keyword }))
    setPage(1)
  }

  // Cập nhật bộ lọc vai trò và đưa về trang 1
  const handleRoleChange = (role: ManagedUserRole | 'ALL') => {
    setFilter((prev) => ({ ...prev, role }))
    setPage(1)
  }

  // Cập nhật bộ lọc trạng thái và đưa về trang 1
  const handleStatusChange = (status: AccountStatus | 'ALL') => {
    setFilter((prev) => ({ ...prev, status }))
    setPage(1)
  }

  // Đặt lại toàn bộ bộ lọc và trang về mặc định
  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setPage(1)
  }

  // Chuyển đổi trạng thái khóa/mở khóa cho tài khoản được chọn
  const handleToggleStatus = (targetUser: AdminUserSummary) => {
    const nextStatus: AccountStatus =
      targetUser.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'

    setUsers((prev) =>
      prev.map((item) =>
        item.id === targetUser.id ? { ...item, accountStatus: nextStatus } : item,
      ),
    )

    if (nextStatus === 'SUSPENDED') {
      toast.success(`Đã cấm tài khoản ${targetUser.fullName}.`)
    } else {
      toast.success(`Đã mở khóa tài khoản ${targetUser.fullName}.`)
    }
  }

  return {
    paginatedUsers,
    totalFiltered: filteredUsers.length,
    filter,
    page,
    limit: PAGE_LIMIT,
    setPage,
    handleKeywordChange,
    handleRoleChange,
    handleStatusChange,
    handleResetFilter,
    handleToggleStatus,
  }
}

