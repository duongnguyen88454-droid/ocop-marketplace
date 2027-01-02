import { customizeAxios } from '@/lib/axios'

import type {
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  LoginPayload,
  RegisterBuyerPayload,
  RegisterHtxPayload,
  ResetPasswordPayload,
  ResetPasswordResponse,
  TokenResponse,
  User,
  VerifyResetOtpPayload,
  VerifyResetOtpResponse,
} from '../types/auth.types'

// Gửi yêu cầu API đăng ký tài khoản người mua
const registerBuyer = async (payload: RegisterBuyerPayload): Promise<User> => {
  const { data } = await customizeAxios.post<User>('/auth/register/buyer', payload)
  return data
}

// Gửi yêu cầu API đăng ký tài khoản hợp tác xã
const registerHtx = async (payload: RegisterHtxPayload): Promise<User> => {
  const { data } = await customizeAxios.post<User>('/auth/register/htx', payload)
  return data
}

// Gửi yêu cầu API đăng nhập và nhận token xác thực
const login = async (payload: LoginPayload): Promise<TokenResponse> => {
  const { data } = await customizeAxios.post<TokenResponse>('/auth/login', payload)
  return data
}

// Gửi yêu cầu API làm mới access token
const refresh = async (): Promise<TokenResponse> => {
  const { data } = await customizeAxios.post<TokenResponse>('/auth/refresh')
  return data
}

// Gửi yêu cầu API đăng xuất khỏi hệ thống
const logout = async (): Promise<void> => {
  await customizeAxios.post('/auth/logout')
}

// Gửi yêu cầu API lấy thông tin người dùng hiện tại
const getMe = async (): Promise<User> => {
  const { data } = await customizeAxios.get<User>('/auth/me')
  return data
}

// POST /api/v1/auth/forgot-password: Gửi hoặc gửi lại mã OTP 6 số qua email
const forgotPassword = async (
  payload: ForgotPasswordPayload,
): Promise<ForgotPasswordResponse> => {
  const { data } = await customizeAxios.post<ForgotPasswordResponse>(
    '/auth/forgot-password',
    payload,
  )
  return data
}

// POST /api/v1/auth/verify-reset-otp: Xác thực OTP 6 số và nhận reset token dùng 1 lần
const verifyResetOtp = async (
  payload: VerifyResetOtpPayload,
): Promise<VerifyResetOtpResponse> => {
  const { data } = await customizeAxios.post<VerifyResetOtpResponse>(
    '/auth/verify-reset-otp',
    payload,
  )
  return data
}

// POST /api/v1/auth/reset-password: Đặt lại mật khẩu mới bằng reset token
const resetPassword = async (
  payload: ResetPasswordPayload,
): Promise<ResetPasswordResponse> => {
  const { data } = await customizeAxios.post<ResetPasswordResponse>(
    '/auth/reset-password',
    payload,
  )
  return data
}

export {
  forgotPassword,
  getMe,
  login,
  logout,
  refresh,
  registerBuyer,
  registerHtx,
  resetPassword,
  verifyResetOtp,
}
