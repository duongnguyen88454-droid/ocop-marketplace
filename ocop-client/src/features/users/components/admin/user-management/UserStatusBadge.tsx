import type { AccountStatus } from '@/features/auth'

import type { ManagedUserRole } from '../../../types/user.types'

const ROLE_LABELS: Record<ManagedUserRole, string> = {
  HTX: 'Hợp tác xã',
  BUYER: 'Người mua',
}

const STATUS_LABELS: Record<AccountStatus, string> = {
  ACTIVE: 'Đang hoạt động',
  SUSPENDED: 'Bị cấm',
  INACTIVE: 'Chờ duyệt',
}

export function UserRoleBadge({ role }: { role: ManagedUserRole }) {
  return <p>{ROLE_LABELS[role]}</p>
}

export function UserStatusBadge({ status }: { status: AccountStatus }) {
  return <p>{STATUS_LABELS[status]}</p>
}
