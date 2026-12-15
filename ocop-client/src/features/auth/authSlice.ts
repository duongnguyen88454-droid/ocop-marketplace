import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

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
    setCredentials(state, action: PayloadAction<User>) {
      state.user = action.payload
      state.isInitialized = true
      setCachedUser(action.payload)
    },
    clearAuth(state) {
      state.user = null
      state.isInitialized = true
      clearCachedUser()
    },
    setAuthInitialized(state) {
      state.isInitialized = true
    },
  },
})

export const { setCredentials, clearAuth, setAuthInitialized } = authSlice.actions
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user
export const selectIsAuthenticated = (state: { auth: AuthState }) => Boolean(state.auth.user)
export const selectAuthInitialized = (state: { auth: AuthState }) => state.auth.isInitialized
export default authSlice.reducer
