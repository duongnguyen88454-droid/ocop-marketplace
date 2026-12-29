import {
  AwardIcon,
  BarChart3Icon,
  BookOpenTextIcon,
  Building2Icon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  ScaleIcon,
  TruckIcon,
  UsersIcon,
} from 'lucide-react'

import { DashboardShell, type SidebarNavItem } from '@/components/sidebar'
import { BRAND } from '@/config/brand'

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboardIcon, end: true },
  { to: '/admin/dashboard', label: 'Dashboard', icon: BarChart3Icon },
  { to: '/admin/users', label: 'Quản lý người dùng', icon: UsersIcon },
  { to: '/admin/cooperatives', label: 'Duyệt hồ sơ HTX', icon: Building2Icon },
  {
    to: '/admin/certificates',
    label: 'Duyệt chứng nhận OCOP',
    icon: AwardIcon,
  },
  { to: '/admin/disputes', label: 'Phân xử khiếu nại', icon: ScaleIcon },
  { to: '/admin/shipping-routes', label: 'Tuyến xe lạnh', icon: TruckIcon },
  { to: '/admin/stories', label: 'Câu chuyện HTX', icon: BookOpenTextIcon },
  {
    to: '/admin/marketing',
    label: 'Nội dung & Marketing',
    icon: MegaphoneIcon,
  },
]

// Bố cục chính cho trang quản trị sử dụng khung DashboardShell toàn cục (shadcn/ui Sidebar)
export function AdminLayout() {
  return (
    <DashboardShell
      homePath="/admin"
      subtitle="Admin Portal"
      mobileBarTitle={`${BRAND.name} — Admin`}
      navAriaLabel="Điều hướng quản trị"
      navItems={ADMIN_NAV_ITEMS}
      fallbackUserName="Quản trị viên"
      fallbackUserEmail="ADMIN"
    />
  )
}
