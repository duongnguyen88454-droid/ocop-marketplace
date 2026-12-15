import type { User } from '../types/auth.types'

const AUTH_USER_STORAGE_KEY = 'ocop_auth_user'

//Hàm này dùng để lưu các thông tin không mấy quang trọng vào local storage
//như tên người dùng email v.v đương nhiên là không lưu access token và refesh token trong đấy
//Để có thể sử dụng lại sau khi reload lại trang web 

//Đọc lại thông tin user lưu trong local storage
export const getCachedUser = (): User | null => {
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

// Lưu lại thông tin user vào local storage
export const setCachedUser = (user: User): void => {
  try {
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage quota or private mode errors
  }
}

//Xóa thông tin user khỏi local storage
export const clearCachedUser = (): void => {
  try {
    localStorage.removeItem(AUTH_USER_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

