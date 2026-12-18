import { useCallback, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

import { registerHtx as registerHtxApi } from '../api/authApi'
import type { RegisterHtxPayload } from '../types/auth.types'

export const useRegisterHtx = () => {
  const [isPending, setIsPending] = useState(false)

  const registerHtx = useCallback(async (payload: RegisterHtxPayload) => {
    setIsPending(true)
    try {
      const user = await registerHtxApi(payload)
      toast.success(`Đăng ký thành công! Chào mừng ${user.fullName}.`)
      return user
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
  }, [])

  return { isPending, registerHtx }
}

