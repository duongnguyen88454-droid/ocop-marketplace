import {
  BookOpenTextIcon,
  HomeIcon,
  LeafIcon,
  PackageIcon,
  ScaleIcon,
  ShoppingBagIcon,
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

  const drawerTitle = (
    <div className="flex items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
        <LeafIcon className="size-4" />
      </span>
      <span className="truncate text-base font-bold tracking-tight text-primary-foreground">
        {BRAND.name}
      </span>
    </div>
  )

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      side="left"
      size="sm"
      title={drawerTitle}
      headerClassName="bg-linear-to-r from-primary-bright via-primary to-primary-bright py-4 text-primary-foreground"
      closeButtonClassName="bg-primary-light/15 text-primary-foreground hover:bg-primary-light/25 hover:text-primary-foreground"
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
          to="/products"
          onClick={closeDrawer}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ShoppingBagIcon className="size-4 text-primary" />
          <span>Sản phẩm</span>
        </Link>

        <Link
          to="/stories"
          onClick={closeDrawer}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <BookOpenTextIcon className="size-4 text-primary" />
          <span>Câu chuyện 3 Miền</span>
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
          to="/disputes"
          onClick={closeDrawer}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ScaleIcon className="size-4 text-primary" />
          <span>Khiếu nại</span>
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

