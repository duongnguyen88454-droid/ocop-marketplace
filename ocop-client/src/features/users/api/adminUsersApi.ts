import { customizeAxios } from '@/lib/axios'
import type { PaginatedResult } from '@/utils'

import type {
  AdminUserSummary,
  ListAdminUsersParams,
  UpdateUserStatusResponse,
} from '../types/user.types'

// Lấy danh sách người dùng có lọc và phân trang từ backend
const getAdminUsers = async (
  params: ListAdminUsersParams,
): Promise<PaginatedResult<AdminUserSummary>> => {
  const { data } = await customizeAxios.get<PaginatedResult<AdminUserSummary>>(
    '/admin/users',
    { params },
  )
  return data
}

// Cấm (SUSPENDED) hoặc mở khóa (ACTIVE) tài khoản người dùng
const updateAdminUserStatus = async (
  userId: string,
  status: 'ACTIVE' | 'SUSPENDED',
): Promise<UpdateUserStatusResponse> => {
  const { data } = await customizeAxios.patch<UpdateUserStatusResponse>(
    `/admin/users/${userId}/status`,
    { status },
  )
  return data
}

export { getAdminUsers, updateAdminUserStatus }
