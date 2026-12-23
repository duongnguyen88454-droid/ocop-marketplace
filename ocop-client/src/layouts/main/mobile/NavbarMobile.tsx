import { useState } from 'react'
import { LeafIcon, MenuIcon } from 'lucide-react'
import { Link } from 'react-router'

import { BRAND } from '@/config/brand'
import type { User } from '@/features/auth'

import { NavbarMobileDrawer } from './NavbarMobileDrawer'

interface NavbarMobileProps {
  user: User | null
}

// Thanh điều hướng dành riêng cho thiết bị Điện thoại kèm Drawer trượt từ trái sang phải
export function NavbarMobile({ user }: NavbarMobileProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <>
      <div className="mx-auto flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu điều hướng"
            className="-ml-1.5 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-primary-foreground transition-colors hover:bg-primary-light/15"
          >
            <MenuIcon className="size-5" />
          </button>

          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
              <LeafIcon className="size-5" />
            </div>
            <span className="truncate text-base leading-tight font-bold tracking-tight">
              {BRAND.name}
            </span>
          </Link>
        </div>

        {!user && (
          <Link
            to="/login"
            className="shrink-0 text-sm font-medium whitespace-nowrap text-primary-foreground transition-opacity hover:opacity-80"
          >
            Đăng nhập
          </Link>
        )}
      </div>

      <NavbarMobileDrawer
        open={drawerOpen}
        user={user}
        onOpenChange={setDrawerOpen}
      />
    </>
  )
}

