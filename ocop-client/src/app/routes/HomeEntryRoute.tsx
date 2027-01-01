import { Navigate } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { selectCurrentUser } from '@/features/auth'
import { HomePage } from '@/features/home/pages/HomePage'

// Cổng trang chủ "/": tự động chuyển hướng ADMIN -> /admin và HTX -> /seller ngay để khung App Shell hiển thị tức thì
export function HomeEntryRoute() {
  const user = useAppSelector(selectCurrentUser)

  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />
  }

  if (user?.role === 'HTX') {
    return <Navigate to="/seller" replace />
  }

  return <HomePage />
}
