import type { AccountStatus } from '@/features/auth'

import type { ManagedUserRole } from '../../../types/user.types'
import { USER_ROLE_LABELS, USER_STATUS_LABELS } from '../../../utils/userStatus'

// Hiển thị nhãn vai trò của người dùng
export function UserRoleBadge({ role }: { role: ManagedUserRole }) {
  return <p>{USER_ROLE_LABELS[role]}</p>
}

// Hiển thị nhãn trạng thái tài khoản của người dùng
export function UserStatusBadge({ status }: { status: AccountStatus }) {
  return <p>{USER_STATUS_LABELS[status]}</p>
}
