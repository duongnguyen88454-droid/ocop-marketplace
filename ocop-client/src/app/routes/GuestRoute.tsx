import { Navigate, Outlet, useLocation } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { selectCurrentUser } from '@/features/auth'

interface GuestLocationState {
  from?: string
}

// Cổng dành cho khách chưa đăng nhập; sau khi đăng nhập sẽ ưu tiên quay lại trang trước đó (nếu có)
export function GuestRoute() {
  const user = useAppSelector(selectCurrentUser)
  const location = useLocation()
  const fromPath = (location.state as GuestLocationState | null)?.from

  if (user) {
    if (user.role === 'BUYER' && fromPath && fromPath.startsWith('/')) {
      return <Navigate to={fromPath} replace />
    }
    const targetPath =
      user.role === 'ADMIN'
        ? '/admin/dashboard'
        : user.role === 'HTX'
          ? '/seller/dashboard'
          : '/'
    return <Navigate to={targetPath} replace />
  }

  return <Outlet />
}

