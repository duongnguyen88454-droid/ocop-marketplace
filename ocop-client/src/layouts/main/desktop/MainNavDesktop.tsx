import { NavLink } from 'react-router'

import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  to: string
  end?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Trang chủ', to: '/', end: true },
  { label: 'Sản phẩm', to: '/products' },
  { label: 'Câu chuyện', to: '/stories' },
  { label: 'Bài viết', to: '/articles' },
]

// Cụm chuyển hướng chính dành riêng cho Desktop (Trang chủ, Sản phẩm, Câu chuyện, Bài viết)
export function MainNavDesktop() {
  const navLinks = NAV_ITEMS.map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'relative flex h-9 items-center whitespace-nowrap text-sm font-medium transition-colors',
          isActive
            ? 'font-semibold text-primary'
            : 'text-foreground/80 hover:text-primary',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span>{item.label}</span>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 -bottom-2.5 h-0.5 rounded-full bg-primary"
            />
          )}
        </>
      )}
    </NavLink>
  ))

  return (
    <nav
      aria-label="Điều hướng danh mục chính"
      className="flex shrink-0 items-center gap-6"
    >
      {navLinks}
    </nav>
  )
}
