import { Navigate, Outlet } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { selectAuthInitialized, selectCurrentUser, type UserRole } from '@/features/auth'

interface RoleRouteProps {
  allowedRoles: UserRole[]
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const user = useAppSelector(selectCurrentUser)
  const isInitialized = useAppSelector(selectAuthInitialized) // dùng để kiểm tra khi mà mới reset trang xem đã đăng nhập rồi hay chưa

  if (!user) {
    if (!isInitialized) return null
    return <Navigate to="/login" replace />
  }

  //Kiểm tra quyền của người dùng và điều hướng đến cổng tương ứng
  if (!allowedRoles.includes(user.role)) {
    const targetPath =
      user.role === 'ADMIN' ? '/admin' : user.role === 'HTX' ? '/seller' : '/'
    return <Navigate to={targetPath} replace />
  }

  return <Outlet />
}

