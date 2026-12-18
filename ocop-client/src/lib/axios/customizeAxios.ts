import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'

import { env } from '@/config/env'
import { API_ENDPOINTS } from './endpoints'

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

let accessToken: string | null = null
let refreshPromise: Promise<string | null> | null = null
let onSessionExpired: (() => void) | null = null

// Lấy access token hiện tại đang lưu trong bộ nhớ
export const getAccessToken = (): string | null => accessToken
// Cập nhật access token mới vào bộ nhớ
export const setAccessToken = (token: string | null): void => { accessToken = token }
// Xóa access token khỏi bộ nhớ khi đăng xuất hoặc hết phiên
export const clearAccessToken = (): void => { accessToken = null }
// Đăng ký callback xử lý khi phiên đăng nhập hết hạn
export const setSessionExpiredHandler = (handler: (() => void) | null): void => { onSessionExpired = handler }

export const customizeAxios = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Gọi API làm mới access token và dùng chung một promise nếu có nhiều request lỗi cùng lúc
const requestTokenRefresh = async (): Promise<string | null> => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ accessToken: string }>(`${env.apiBaseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, undefined, { withCredentials: true })
      .then((response) => {
        const nextToken = response.data.accessToken
        setAccessToken(nextToken)
        return nextToken
      })
      .catch((error: unknown) => {
        clearAccessToken()
        onSessionExpired?.()
        throw error
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

customizeAxios.interceptors.request.use((config) => {
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

customizeAxios.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ code?: string; message?: string }>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined
    const status = error.response?.status
    const code = error.response?.data?.code
    const isRefreshEndpoint = originalRequest?.url?.includes(API_ENDPOINTS.AUTH.REFRESH)

    if (status === 401 && code === 'ACCESS_TOKEN_EXPIRED' && originalRequest && !originalRequest._retry && !isRefreshEndpoint) {
      originalRequest._retry = true
      const nextToken = await requestTokenRefresh()
      if (nextToken) {
        originalRequest.headers.Authorization = `Bearer ${nextToken}`
      }
      return customizeAxios(originalRequest as AxiosRequestConfig)
    }

    return Promise.reject(error)
  }
)

export default customizeAxios
