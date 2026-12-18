import { Link } from 'react-router'

import { Separator } from '@/components/ui/separator'

// Các liên kết đăng ký và đăng nhập khi người dùng chưa xác thực
export function NavbarAuthLinks() {
  return (
    <>
      <Link
        to="/register/htx"
        className="font-medium text-primary-foreground transition-opacity hover:opacity-80"
      >
        Đăng ký người bán
      </Link>

      <Link
        to="/register/buyer"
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
    </>
  )
}

