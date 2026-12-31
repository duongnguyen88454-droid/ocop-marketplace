import { useEffect, useState } from 'react'
import {
  AlertTriangleIcon,
  BarChart3Icon,
  BookOpenTextIcon,
  BoxesIcon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  PackageIcon,
  ShoppingBagIcon,
  WalletIcon,
} from 'lucide-react'
import { Navigate } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { DashboardContentSkeleton } from '@/components/skeletons'
import { DashboardShell, type SidebarNavItem } from '@/components/sidebar'
import { BRAND } from '@/config/brand'
import {
  clearCachedUser,
  selectAuthInitialized,
  selectCurrentUser,
  setCachedUser,
} from '@/features/auth'
import { getMyHtxApplication } from '@/features/producers'
import type { ApprovalStatus } from '@/utils'

const SELLER_NAV_ITEMS: SidebarNavItem[] = [
  { to: '/seller', label: 'Tổng quan', icon: LayoutDashboardIcon, end: true },
  { to: '/seller/dashboard', label: 'Dashboard', icon: BarChart3Icon },
  { to: '/seller/products', label: 'Quản lý sản phẩm', icon: PackageIcon },
  { to: '/seller/batches', label: 'Kho & Lô hàng', icon: BoxesIcon },
  { to: '/seller/orders', label: 'Đơn hàng sỉ', icon: ShoppingBagIcon },
  { to: '/seller/stories', label: 'Câu chuyện HTX', icon: BookOpenTextIcon },
  {
    to: '/seller/collections',
    label: 'Chiến dịch mùa vụ',
    icon: MegaphoneIcon,
  },
  { to: '/seller/wallet', label: 'Ví & Doanh thu', icon: WalletIcon },
  { to: '/seller/disputes', label: 'Khiếu nại (ODR)', icon: AlertTriangleIcon },
]

// Bố cục chính cho Kênh HTX: kiểm tra trạng thái duyệt trước khi hiển thị DashboardShell toàn cục (shadcn/ui Sidebar)
export function SellerLayout() {
  const user = useAppSelector(selectCurrentUser)
  const isInitialized = useAppSelector(selectAuthInitialized)
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus | null>(
    null,
  )
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    if (!isInitialized) return

    let cancelled = false

    const checkStatus = async () => {
      try {
        const application = await getMyHtxApplication()
        if (!cancelled) {
          if (application.approvalStatus === 'APPROVED') {
            if (user) setCachedUser(user)
          } else {
            clearCachedUser()
          }
          setApprovalStatus(application.approvalStatus)
        }
      } catch {
        if (!cancelled) {
          clearCachedUser()
          setApprovalStatus('PENDING')
        }
      } finally {
        if (!cancelled) {
          setIsChecking(false)
        }
      }
    }

    void checkStatus()
    return () => {
      cancelled = true
    }
  }, [isInitialized, user])

  const isVerifyingAccess = !isInitialized || isChecking

  if (!isVerifyingAccess && approvalStatus !== 'APPROVED') {
    return <Navigate to="/seller/application" replace />
  }

  return (
    <DashboardShell
      homePath="/seller"
      subtitle="Kênh Hợp tác xã"
      mobileBarTitle={`${BRAND.name} — Kênh HTX`}
      navAriaLabel="Điều hướng kênh hợp tác xã"
      navItems={SELLER_NAV_ITEMS}
      fallbackUserName="Hợp tác xã"
      fallbackUserEmail="HTX"
      contentOverride={
        isVerifyingAccess ? <DashboardContentSkeleton /> : undefined
      }
    />
  )
}
