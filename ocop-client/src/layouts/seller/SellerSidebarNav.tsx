import {
  AlertTriangleIcon,
  BarChart3Icon,
  BoxesIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ShoppingBagIcon,
  WalletIcon,
} from 'lucide-react'
import { NavLink } from 'react-router'

import { cn } from '@/lib/utils'

interface SellerSidebarNavProps {
  onNavigate?: () => void
}

// Tạo lớp CSS cho liên kết điều hướng dựa trên trạng thái đang chọn
const getNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-primary text-primary-foreground shadow-xs'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )

// Danh sách liên kết điều hướng các mục quản lý của hợp tác xã
export function SellerSidebarNav({ onNavigate }: SellerSidebarNavProps) {
  return (
    <nav
      aria-label="Điều hướng kênh hợp tác xã"
      className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
    >
      <NavLink to="/seller" end onClick={onNavigate} className={getNavLinkClassName}>
        <LayoutDashboardIcon className="size-4 shrink-0" />
        <span className="truncate">Tổng quan</span>
      </NavLink>

      <NavLink to="/seller/dashboard" onClick={onNavigate} className={getNavLinkClassName}>
        <BarChart3Icon className="size-4 shrink-0" />
        <span className="truncate">Dashboard</span>
      </NavLink>

      <NavLink to="/seller/products" onClick={onNavigate} className={getNavLinkClassName}>
        <PackageIcon className="size-4 shrink-0" />
        <span className="truncate">Quản lý sản phẩm</span>
      </NavLink>

      <NavLink to="/seller/batches" onClick={onNavigate} className={getNavLinkClassName}>
        <BoxesIcon className="size-4 shrink-0" />
        <span className="truncate">Kho &amp; Lô hàng</span>
      </NavLink>

      <NavLink to="/seller/orders" onClick={onNavigate} className={getNavLinkClassName}>
        <ShoppingBagIcon className="size-4 shrink-0" />
        <span className="truncate">Đơn hàng sỉ</span>
      </NavLink>

      <NavLink to="/seller/wallet" onClick={onNavigate} className={getNavLinkClassName}>
        <WalletIcon className="size-4 shrink-0" />
        <span className="truncate">Ví &amp; Doanh thu</span>
      </NavLink>

      <NavLink to="/seller/disputes" onClick={onNavigate} className={getNavLinkClassName}>
        <AlertTriangleIcon className="size-4 shrink-0" />
        <span className="truncate">Khiếu nại (ODR)</span>
      </NavLink>
    </nav>
  )
}
