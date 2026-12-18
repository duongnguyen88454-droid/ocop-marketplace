import type { AccountStatus } from '@/features/auth'

import type { ManagedUserRole } from '../types/user.types'

export const USER_ROLE_LABELS: Record<ManagedUserRole, string> = {
  HTX: 'Hợp tác xã',
  BUYER: 'Người mua',
}

export const USER_STATUS_LABELS: Record<AccountStatus, string> = {
  ACTIVE: 'Đang hoạt động',
  SUSPENDED: 'Bị cấm',
  INACTIVE: 'Chờ duyệt',
}

