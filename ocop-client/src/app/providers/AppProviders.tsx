import { useEffect, type ReactNode } from 'react'
import { Provider } from 'react-redux'

import { store } from '@/app/store'
import { useAppDispatch } from '@/app/store/hooks'
import { clearAuth, refresh, setCredentials } from '@/features/auth'
import { setAccessToken } from '@/lib/axios'

interface AppProvidersProps {
  children: ReactNode
}

//Đoạn code này có chức năng chính là khi người dùng nhấn f5 hoặc mới vào web
//thì hệ thống sẽ tự động request api refesh để lấy token và user nếu không có
//thì người dùng đã đăng nhập rồi thì hệ thống đăng nhập vào luôn còn nếu hết
//  refesh token thì sẻ để người dùng đăng nhập lại
function AuthInitializer({ children }: AppProvidersProps) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    let active = true

    const initAuth = async () => {
      try {
        const response = await refresh()
        if (!active) return
        setAccessToken(response.accessToken)
        dispatch(setCredentials(response.user))
      } catch {
        // Not logged in or refresh cookie expired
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
