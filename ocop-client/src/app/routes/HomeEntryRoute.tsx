import { Navigate } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { selectCurrentUser } from '@/features/auth'
import { HomePage } from '@/features/home/pages/HomePage'

// Cổng trang chủ "/": tự động chuyển hướng ADMIN -> /admin/dashboard và HTX -> /seller/dashboard
export function HomeEntryRoute() {
  const user = useAppSelector(selectCurrentUser)

  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />
  }

  if (user?.role === 'HTX') {
    return <Navigate to="/seller/dashboard" replace />
  }

  return <HomePage />
}
