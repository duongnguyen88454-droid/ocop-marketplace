import { useCallback, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

import { useAppDispatch } from '@/app/store/hooks'
import { setAccessToken } from '@/lib/axios'

import { login as loginApi } from '../api/authApi'
import { setCredentials } from '../authSlice'
import type { LoginPayload } from '../types/auth.types'

// Hook quản lý trạng thái và xử lý đăng nhập người dùng
export const useLogin = () => {
  const [isPending, setIsPending] = useState(false)
  const dispatch = useAppDispatch()

  // Gọi API đăng nhập, lưu token và cập nhật Redux store
  const login = useCallback(async (payload: LoginPayload) => {
    setIsPending(true)
    try {
      const response = await loginApi(payload)
      setAccessToken(response.accessToken)
      dispatch(setCredentials(response.user))
      toast.success(`Đăng nhập thành công! Chào mừng ${response.user.fullName}.`)
      return response
    } catch (err: unknown) {
      const responseMessage = axios.isAxiosError<{ message?: string | string[] }>(err)
        ? err.response?.data?.message
        : undefined
      const message = Array.isArray(responseMessage)
        ? responseMessage[0]
        : (responseMessage ?? (axios.isAxiosError(err) ? err.message : 'Đã xảy ra lỗi không xác định.'))
      toast.error(message)
      return null
    } finally {
      setIsPending(false)
    }
  }, [dispatch])

  return { isPending, login }
}

