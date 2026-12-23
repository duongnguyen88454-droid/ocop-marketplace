import {
  HomeIcon,
  PackageIcon,
  ShoppingCartIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { Drawer } from '@/components/ui/drawer'
import { BRAND } from '@/config/brand'
import { type User } from '@/features/auth'

interface NavbarMobileDrawerProps {
  open: boolean
  user: User | null
  onOpenChange: (open: boolean) => void
}

// Menu trượt từ trái sang phải dành riêng cho màn hình điện thoại (Desktop không hiển thị)
export function NavbarMobileDrawer({
  open,
  onOpenChange,
}: NavbarMobileDrawerProps) {

  const closeDrawer = () => onOpenChange(false)

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      side="left"
      size="sm"
      title={BRAND.name}
      description={BRAND.slogan}
    >
      <nav aria-label="Menu di động" className="flex flex-col gap-1">
        <Link
          to="/"
          onClick={closeDrawer}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <HomeIcon className="size-4 text-primary" />
          <span>Trang chủ</span>
        </Link>

        <Link
          to="/orders"
          onClick={closeDrawer}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <PackageIcon className="size-4 text-primary" />
          <span>Đơn hàng</span>
        </Link>

        <Link
          to="/cart"
          onClick={closeDrawer}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ShoppingCartIcon className="size-4 text-primary" />
          <span>Giỏ hàng</span>
        </Link>
      </nav>
    </Drawer>
  )
}

