import { LeafIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Separator } from '@/components/ui/separator'
import { BRAND } from '@/config/brand'

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-primary-hover bg-linear-to-r from-primary-bright via-primary to-primary-bright text-primary-foreground shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary-light text-primary">
            <LeafIcon className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-base leading-tight font-bold tracking-tight">
              {BRAND.name}
            </span>
            <span className="text-xs text-primary-light/90">
              {BRAND.slogan}
            </span>
          </div>
        </Link>



        <nav
          aria-label="Tài khoản"
          className="order-2 flex items-center gap-4 text-m md:order-3"
        >
          <Link
            to="/register/htx"
            className="font-medium text-primary-foreground transition-opacity hover:opacity-80"
          >
            Đăng ký người bán
          </Link>

          <Link
            to="/register"
            className="font-medium text-primary-foreground transition-opacity hover:opacity-80"
          >
            Đăng ký
          </Link>
          <Separator
            orientation="vertical"
            className="h-7 bg-primary-light/40"
          />
          <Link
            to="/login"
            className="font-medium text-primary-foreground transition-opacity hover:opacity-80"
          >
            Đăng nhập
          </Link>
        </nav>
      </div>
    </header>
  )
}
