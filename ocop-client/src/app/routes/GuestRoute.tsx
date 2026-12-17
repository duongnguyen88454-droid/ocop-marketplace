import { Navigate, Outlet } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { selectCurrentUser } from '@/features/auth'

//Đây sẻ là cổng mà danh cho khách hàng chưa đăng nhập
export function GuestRoute() {
  const user = useAppSelector(selectCurrentUser)

  //Kiểm tra xem khách hàng có đăng nhập không và nếu có thì kiểm tra quyền để điều hướng đến cổng tương
  if (user) {
    const targetPath =
      user.role === 'ADMIN' ? '/admin' : user.role === 'HTX' ? '/seller' : '/'
    return <Navigate to={targetPath} replace />
  }

  return <Outlet />
}

