import { API_ENDPOINTS, customizeAxios } from '@/lib/axios'

import type { LoginPayload, RegisterBuyerPayload, RegisterHtxPayload, TokenResponse, User } from '../types/auth.types'

// Gửi yêu cầu API đăng ký tài khoản người mua
const registerBuyer = async (payload: RegisterBuyerPayload): Promise<User> => {
  const { data } = await customizeAxios.post<User>(API_ENDPOINTS.AUTH.REGISTER_BUYER, payload)
  return data
}

// Gửi yêu cầu API đăng ký tài khoản hợp tác xã
const registerHtx = async (payload: RegisterHtxPayload): Promise<User> => {
  const { data } = await customizeAxios.post<User>(API_ENDPOINTS.AUTH.REGISTER_HTX, payload)
  return data
}

// Gửi yêu cầu API đăng nhập và nhận token xác thực
const login = async (payload: LoginPayload): Promise<TokenResponse> => {
  const { data } = await customizeAxios.post<TokenResponse>(API_ENDPOINTS.AUTH.LOGIN, payload)
  return data
}

// Gửi yêu cầu API làm mới access token
const refresh = async (): Promise<TokenResponse> => {
  const { data } = await customizeAxios.post<TokenResponse>(API_ENDPOINTS.AUTH.REFRESH)
  return data
}

// Gửi yêu cầu API đăng xuất khỏi hệ thống
const logout = async (): Promise<void> => {
  await customizeAxios.post(API_ENDPOINTS.AUTH.LOGOUT)
}

// Gửi yêu cầu API lấy thông tin người dùng hiện tại
const getMe = async (): Promise<User> => {
  const { data } = await customizeAxios.get<User>(API_ENDPOINTS.AUTH.ME)
  return data
}

export { getMe, login, logout, refresh, registerBuyer, registerHtx }
