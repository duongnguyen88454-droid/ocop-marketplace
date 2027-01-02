import { isValidEmail } from '@/utils/validation'

const OTP_PATTERN = /^[0-9]{6}$/

export function validateForgotPasswordEmail(email: string): string | null {
  const trimmed = email.trim()
  if (!trimmed) {
    return 'Vui lòng nhập email tài khoản.'
  }
  if (!isValidEmail(trimmed)) {
    return 'Địa chỉ email không đúng định dạng.'
  }
  return null
}

export function validateResetOtp(otp: string): string | null {
  const cleaned = otp.trim()
  if (!cleaned) {
    return 'Vui lòng nhập mã xác thực OTP.'
  }
  if (!OTP_PATTERN.test(cleaned)) {
    return 'Mã OTP phải gồm đúng 6 chữ số.'
  }
  return null
}

export function validateResetPasswordFields(
  newPassword: string,
  confirmPassword: string,
): { newPassword?: string; confirmPassword?: string } {
  const errors: { newPassword?: string; confirmPassword?: string } = {}
  if (!newPassword) {
    errors.newPassword = 'Vui lòng nhập mật khẩu mới.'
  } else if (newPassword.length < 8) {
    errors.newPassword = 'Mật khẩu mới phải có ít nhất 8 ký tự.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Vui lòng xác nhận lại mật khẩu mới.'
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = 'Mật khẩu xác nhận không khớp.'
  }
  return errors
}

export function formatCountdownSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

