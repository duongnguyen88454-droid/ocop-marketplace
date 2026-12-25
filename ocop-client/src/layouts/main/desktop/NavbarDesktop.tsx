import { LeafIcon } from 'lucide-react'
import { Link } from 'react-router'

import { BRAND } from '@/config/brand'
import type { User } from '@/features/auth'

import { NavbarAuthLinks } from './NavbarAuthLinks'
import { NavbarUserMenu } from './NavbarUserMenu'

interface NavbarDesktopProps {
  user: User | null
}

// Thanh điều hướng dành riêng cho thiết bị Laptop / Desktop
export function NavbarDesktop({ user }: NavbarDesktopProps) {
  return (
    <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 lg:px-5">
      <Link to="/" className="flex items-center gap-2.5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
          <LeafIcon className="size-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-base leading-tight font-bold tracking-tight">
            {BRAND.name}
          </span>
          <span className="text-xs text-primary-light/90">{BRAND.slogan}</span>
        </div>
      </Link>

      <nav aria-label="Tài khoản" className="flex items-center gap-4 text-sm">
        {user ? <NavbarUserMenu user={user} /> : <NavbarAuthLinks />}
      </nav>
    </div>
  )
}

