import { useCallback, useState, type Dispatch, type SetStateAction } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import { updateAdminUserStatus } from '../api/adminUsersApi'
import type { AdminUserSummary } from '../types/user.types'

// Hook xử lý optimistic UI khóa / mở khóa tài khoản người dùng (rollback khi API lỗi)
export function useAdminUserStatusToggle(
  setUsers: Dispatch<SetStateAction<AdminUserSummary[]>>,
) {
  const [updatingUserIds, setUpdatingUserIds] = useState<string[]>([])

  const handleToggleStatus = useCallback(
    async (targetUser: AdminUserSummary) => {
      if (updatingUserIds.includes(targetUser.id)) return

      const previousStatus = targetUser.accountStatus
      const nextStatus: 'ACTIVE' | 'SUSPENDED' =
        previousStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'

      setUpdatingUserIds((prev) => [...prev, targetUser.id])
      setUsers((prev) =>
        prev.map((item) =>
          item.id === targetUser.id
            ? { ...item, accountStatus: nextStatus }
            : item,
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
        toast.success(
          updated.accountStatus === 'SUSPENDED'
            ? `Đã cấm tài khoản ${targetUser.fullName}.`
            : `Đã mở khóa tài khoản ${targetUser.fullName}.`,
        )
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
    },
    [setUsers, updatingUserIds],
  )

  return { updatingUserIds, handleToggleStatus }
}

