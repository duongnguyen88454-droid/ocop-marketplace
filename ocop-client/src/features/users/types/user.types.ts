import type { AccountStatus } from '@/features/auth'

export type ManagedUserRole = 'BUYER' | 'HTX'

export interface AdminUserSummary {
  id: string
  email: string
  fullName: string
  phone: string | null
  role: ManagedUserRole
  accountStatus: AccountStatus
  createdAt: string
}

export interface AdminUsersFilter {
  keyword: string
  role: ManagedUserRole | 'ALL'
  status: AccountStatus | 'ALL'
}

