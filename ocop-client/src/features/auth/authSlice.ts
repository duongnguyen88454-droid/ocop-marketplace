import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { invalidateCache } from '@/lib/cache'

import type { User } from './types/auth.types'
import { clearCachedUser, getCachedUser, setCachedUser } from './utils/authStorage'

interface AuthState {
  user: User | null
  isInitialized: boolean
}

const initialState: AuthState = {
  user: getCachedUser(),
  isInitialized: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Cập nhật thông tin người dùng vào Redux store và localStorage (xóa cache nếu đổi sang tài khoản khác)
    setCredentials(state, action: PayloadAction<User>) {
      if (state.user && state.user.id !== action.payload.id) {
        invalidateCache()
      }
      state.user = action.payload
      state.isInitialized = true
      setCachedUser(action.payload)
    },
    // Xóa thông tin xác thực khỏi Redux store, localStorage và dọn sạch toàn bộ RAM cache (Cache Purge on Logout)
    clearAuth(state) {
      state.user = null
      state.isInitialized = true
      clearCachedUser()
      invalidateCache()
    },
    // Đánh dấu trạng thái xác thực đã được khởi tạo
    setAuthInitialized(state) {
      state.isInitialized = true
    },
  },
})

export const { setCredentials, clearAuth, setAuthInitialized } = authSlice.actions
// Lấy thông tin người dùng hiện tại từ Redux store
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user
// Kiểm tra người dùng đã đăng nhập hay chưa
export const selectIsAuthenticated = (state: { auth: AuthState }) => Boolean(state.auth.user)
// Lấy trạng thái khởi tạo phiên xác thực
export const selectAuthInitialized = (state: { auth: AuthState }) => state.auth.isInitialized
export default authSlice.reducer
