import {
  AwardIcon,
  BarChart3Icon,
  Building2Icon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  ScaleIcon,
  TruckIcon,
  UsersIcon,
} from 'lucide-react'
import { NavLink } from 'react-router'

import { cn } from '@/lib/utils'

interface AdminSidebarNavProps {
  onNavigate?: () => void
}

// Tạo lớp CSS cho liên kết điều hướng dựa trên trạng thái đang chọn
const getNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-primary text-primary-foreground shadow-xs'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )

// Danh sách liên kết điều hướng các mục quản trị
export function AdminSidebarNav({ onNavigate }: AdminSidebarNavProps) {
  return (
    <nav
      aria-label="Điều hướng quản trị"
      className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
    >
      <NavLink to="/admin" end onClick={onNavigate} className={getNavLinkClassName}>
        <LayoutDashboardIcon className="size-4 shrink-0" />
        <span className="truncate">Tổng quan</span>
      </NavLink>

      <NavLink to="/admin/dashboard" onClick={onNavigate} className={getNavLinkClassName}>
        <BarChart3Icon className="size-4 shrink-0" />
        <span className="truncate">Dashboard</span>
      </NavLink>

      <NavLink to="/admin/users" onClick={onNavigate} className={getNavLinkClassName}>
        <UsersIcon className="size-4 shrink-0" />
        <span className="truncate">Quản lý người dùng</span>
      </NavLink>

      <NavLink to="/admin/cooperatives" onClick={onNavigate} className={getNavLinkClassName}>
        <Building2Icon className="size-4 shrink-0" />
        <span className="truncate">Duyệt hồ sơ HTX</span>
      </NavLink>

      <NavLink to="/admin/certificates" onClick={onNavigate} className={getNavLinkClassName}>
        <AwardIcon className="size-4 shrink-0" />
        <span className="truncate">Duyệt chứng nhận OCOP</span>
      </NavLink>

      <NavLink to="/admin/disputes" onClick={onNavigate} className={getNavLinkClassName}>
        <ScaleIcon className="size-4 shrink-0" />
        <span className="truncate">Phân xử khiếu nại</span>
      </NavLink>

      <NavLink to="/admin/shipping-routes" onClick={onNavigate} className={getNavLinkClassName}>
        <TruckIcon className="size-4 shrink-0" />
        <span className="truncate">Tuyến xe lạnh</span>
      </NavLink>

      <NavLink to="/admin/marketing" onClick={onNavigate} className={getNavLinkClassName}>
        <MegaphoneIcon className="size-4 shrink-0" />
        <span className="truncate">Nội dung &amp; Marketing</span>
      </NavLink>
    </nav>
  )
}
