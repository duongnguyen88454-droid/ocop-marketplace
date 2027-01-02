import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import { getApiErrorMessage } from '@/utils/apiError'

import { forgotPassword, resetPassword, verifyResetOtp } from '../api/authApi'
import type { ForgotPasswordStep } from '../types/auth.types'
import {
  validateForgotPasswordEmail,
  validateResetOtp,
  validateResetPasswordFields,
} from '../utils/validateForgotPassword'

// Hook điều phối luồng Quên mật khẩu 3 bước khớp openapi.yaml (/forgot-password -> /verify-reset-otp -> /reset-password)
export function useForgotPasswordFlow() {
  const navigate = useNavigate()
  const [step, setStep] = useState<ForgotPasswordStep>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [infoMessage, setInfoMessage] = useState<string | null>(null)

  const [resendSeconds, setResendSeconds] = useState(0)
  const [expirySeconds, setExpirySeconds] = useState(0)
  const [isPending, setIsPending] = useState(false)

  const [emailError, setEmailError] = useState<string | null>(null)
  const [otpError, setOtpError] = useState<string | null>(null)
  const [passwordErrors, setPasswordErrors] = useState<{
    newPassword?: string
    confirmPassword?: string
  }>({})

  const hasActiveTimer = resendSeconds > 0 || expirySeconds > 0

  useEffect(() => {
    if (!hasActiveTimer) return
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0))
      setExpirySeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [hasActiveTimer])

  const requestOtp = async (isResend = false) => {
    const error = validateForgotPasswordEmail(email)
    if (error) {
      setEmailError(error)
      return
    }
    if (isResend && resendSeconds > 0) return

    setIsPending(true)
    setEmailError(null)
    setOtpError(null)
    try {
      const response = await forgotPassword({ email: email.trim() })
      setInfoMessage(response.message)
      setExpirySeconds(response.expiresIn)
      setResendSeconds(response.resendAfter)
      setOtp('')
      setStep('otp')
      toast.success(
        isResend ? 'Đã tiếp nhận yêu cầu gửi lại mã OTP.' : 'Đã tiếp nhận yêu cầu khôi phục mật khẩu.',
      )
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Không thể gửi mã xác thực lúc này. Vui lòng thử lại.',
      )
      if (isResend) {
        setOtpError(message)
      } else {
        setEmailError(message)
      }
    } finally {
      setIsPending(false)
    }
  }

  const submitOtp = async () => {
    const error = validateResetOtp(otp)
    if (error) {
      setOtpError(error)
      return
    }

    setIsPending(true)
    setOtpError(null)
    try {
      const response = await verifyResetOtp({
        email: email.trim(),
        otp: otp.trim(),
      })
      setResetToken(response.resetToken)
      setExpirySeconds(response.expiresIn)
      setPasswordErrors({})
      setStep('reset')
    } catch (err) {
      setOtpError(
        getApiErrorMessage(err, 'Mã OTP không hợp lệ hoặc đã hết hạn.'),
      )
    } finally {
      setIsPending(false)
    }
  }

  const submitNewPassword = async () => {
    const errors = validateResetPasswordFields(newPassword, confirmPassword)
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors)
      return
    }

    setIsPending(true)
    setPasswordErrors({})
    try {
      const response = await resetPassword({
        resetToken,
        newPassword,
      })
      toast.success(response.message || 'Đặt lại mật khẩu thành công.')
      void navigate('/login', { replace: true })
    } catch (err) {
      toast.error(
        getApiErrorMessage(
          err,
          'Mã đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.',
        ),
      )
    } finally {
      setIsPending(false)
    }
  }

  const backToEmail = () => {
    setStep('email')
    setOtp('')
    setOtpError(null)
    setResetToken('')
  }

  return {
    step,
    email,
    otp,
    newPassword,
    confirmPassword,
    infoMessage,
    resendSeconds,
    expirySeconds,
    isPending,
    emailError,
    otpError,
    passwordErrors,
    setEmail: (value: string) => {
      setEmail(value)
      if (emailError) setEmailError(null)
    },
    setOtp: (value: string) => {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 6)
      setOtp(digitsOnly)
      if (otpError) setOtpError(null)
    },
    setNewPassword: (value: string) => {
      setNewPassword(value)
      if (passwordErrors.newPassword) {
        setPasswordErrors((prev) => ({ ...prev, newPassword: undefined }))
      }
    },
    setConfirmPassword: (value: string) => {
      setConfirmPassword(value)
      if (passwordErrors.confirmPassword) {
        setPasswordErrors((prev) => ({ ...prev, confirmPassword: undefined }))
      }
    },
    requestOtp,
    submitOtp,
    submitNewPassword,
    backToEmail,
  }
}
