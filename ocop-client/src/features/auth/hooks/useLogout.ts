import { useCallback } from 'react'
import toast from 'react-hot-toast'

import { useAppDispatch } from '@/app/store/hooks'
import { clearAccessToken } from '@/lib/axios'

import { logout as logoutApi } from '../api/authApi'
import { clearAuth } from '../authSlice'

export const useLogout = () => {
  const dispatch = useAppDispatch()

  const logout = useCallback(() => {
    clearAccessToken()
    dispatch(clearAuth())
    toast.success('Đăng xuất thành công.')

    void logoutApi().catch(() => {
      // Best-effort revoke on server; local session is already cleared
    })
  }, [dispatch])

  return { logout }
}
