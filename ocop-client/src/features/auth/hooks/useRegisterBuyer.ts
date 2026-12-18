import { useCallback, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

import { registerBuyer as registerBuyerApi } from '../api/authApi'
import type { RegisterBuyerPayload } from '../types/auth.types'

export const useRegisterBuyer = () => {
  const [isPending, setIsPending] = useState(false)

  const registerBuyer = useCallback(async (payload: RegisterBuyerPayload) => {
    setIsPending(true)
    try {
      const user = await registerBuyerApi(payload)
      toast.success(`Đăng ký thành công! Chào mừng ${user.fullName}.`)
      return user
    } catch (err: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(err)
        ? (err.response?.data?.message ?? err.message) : 'Đã xảy ra lỗi không xác định.'
      toast.error(message)
      return null
    } finally {
      setIsPending(false)
    }
  }, [])

  return { isPending, registerBuyer }
}
