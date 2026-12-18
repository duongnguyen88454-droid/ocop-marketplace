import type { LoginFormErrors, LoginFormValues } from '../types/auth.types'

export const LOGIN_FIELD_CLASS =
  'h-14 rounded-xl border-border/70 bg-muted/60 px-4 text-base text-foreground placeholder:text-muted-foreground'

// Kiểm tra hợp lệ dữ liệu form đăng nhập
export const validateLoginForm = (values: LoginFormValues): LoginFormErrors => {
  const errors: LoginFormErrors = {}

  if (!values.email.trim()) {
    errors.email = 'Vui lòng nhập email đăng nhập.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Email không đúng định dạng.'
  }

  if (!values.password) {
    errors.password = 'Vui lòng nhập mật khẩu.'
  } else if (values.password.length < 8) {
    errors.password = 'Mật khẩu phải có ít nhất 8 ký tự.'
  }

  return errors
}

