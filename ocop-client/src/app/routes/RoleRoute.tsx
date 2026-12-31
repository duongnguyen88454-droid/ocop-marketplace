import { Navigate, Outlet, useLocation } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { PageLoader } from '@/components/feedback'
import {
  selectAuthInitialized,
  selectCurrentUser,
  type UserRole,
} from '@/features/auth'

interface RoleRouteProps {
  allowedRoles: UserRole[]
}

// Bảo vệ route theo danh sách vai trò người dùng được phép truy cập
export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const user = useAppSelector(selectCurrentUser)
  const isInitialized = useAppSelector(selectAuthInitialized)
  const location = useLocation()

  if (!user) {
    if (!isInitialized) return null
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  // Kiểm tra quyền của người dùng và điều hướng đến cổng tương ứng
  if (!allowedRoles.includes(user.role)) {
    const targetPath =
      user.role === 'ADMIN' ? '/admin' : user.role === 'HTX' ? '/seller' : '/'
    return <Navigate to={targetPath} replace />
  }

  // Chờ `AuthInitializer` khôi phục `accessToken` trước khi mount trang con (tránh lỗi 401 sớm khi F5).
  // Riêng nhánh HTX trên `/seller/*` (trừ `/seller/application`) cho mount `SellerLayout` ngay để hiện App Shell + Skeleton tức thì.
  if (!isInitialized) {
    const isSellerShellRoute =
      user.role === 'HTX' &&
      location.pathname.startsWith('/seller') &&
      !location.pathname.startsWith('/seller/application')

    if (!isSellerShellRoute) {
      return <PageLoader />
    }
  }

  return <Outlet />
}
