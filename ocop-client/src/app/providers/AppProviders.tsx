import { useEffect, type ReactNode } from 'react'
import { Provider } from 'react-redux'

import { store } from '@/app/store'
import { useAppDispatch } from '@/app/store/hooks'
import {
  clearAuth,
  refresh,
  setAuthInitialized,
  setCredentials,
} from '@/features/auth'
import { getCachedUser } from '@/features/auth/utils/authStorage'
import { setAccessToken } from '@/lib/axios'

interface AppProvidersProps {
  children: ReactNode
}

// Tự động làm mới phiên đăng nhập nếu trình duyệt đã có thông tin người dùng lưu trước đó
function AuthInitializer({ children }: AppProvidersProps) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (!getCachedUser()) {
      dispatch(setAuthInitialized())
      return
    }

    let active = true

    const initAuth = async () => {
      try {
        const response = await refresh()
        if (!active) return
        setAccessToken(response.accessToken)
        dispatch(setCredentials(response.user))
      } catch {
        // Refresh cookie hết hạn hoặc bị thu hồi -> xóa phiên cũ
        if (active) {
          dispatch(clearAuth())
        }
      }
    }

    void initAuth()

    return () => {
      active = false
    }
  }, [dispatch])

  return <>{children}</>
}
//Cung cấp context quản lý state golbal 
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <Provider store={store}>
      <AuthInitializer>{children}</AuthInitializer>
    </Provider>
  )
}
