// Public API for the auth feature
export { getMe, login, logout, refresh, registerBuyer, registerHtx } from './api/authApi'
export {
  clearAuth,
  selectAuthInitialized,
  selectCurrentUser,
  selectIsAuthenticated,
  setAuthInitialized,
  setCredentials,
} from './authSlice'
export { useLogin } from './hooks/useLogin'
export { useLogout } from './hooks/useLogout'
export { useRegisterBuyer } from './hooks/useRegisterBuyer'
export { useRegisterHtx } from './hooks/useRegisterHtx'
export { clearCachedUser, setCachedUser } from './utils/authStorage'
export type {
  AccountStatus,
  LoginPayload,
  RegisterBuyerPayload,
  RegisterHtxPayload,
  TokenResponse,
  User,
  UserRole,
} from './types/auth.types'
