import {
  ChevronDownIcon,
  LogOutIcon,
  PackageIcon,
  ScaleIcon,
  UserIcon,
} from 'lucide-react'
import { useNavigate } from 'react-router'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useLogout, type User } from '@/features/auth'

interface NavbarUserMenuProps {
  user: User
}

// Menu thả xuống hiển thị thông tin tài khoản và nút đăng xuất
export function NavbarUserMenu({ user }: NavbarUserMenuProps) {
  const navigate = useNavigate()
  const { logout } = useLogout()

  // Xử lý đăng xuất và đưa người dùng về trang chủ
  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary-light/15 px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-light/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-light">
        <span className="flex size-7 items-center justify-center rounded-full bg-primary-light text-primary">
          <UserIcon className="size-4" />
        </span>
        <span className="max-w-80 min-w-25 truncate text-left">{user.fullName}</span>
        <ChevronDownIcon className="size-4 opacity-80" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-1.5">
            <span className="truncate text-sm font-semibold text-foreground">
              {user.fullName}
            </span>
            <span className="truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {user.role === 'BUYER' && (
          <>
            <DropdownMenuItem
              onClick={() => void navigate('/orders')}
              className="cursor-pointer py-2"
            >
              <PackageIcon />
              <span>Đơn hàng của tôi</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => void navigate('/disputes')}
              className="cursor-pointer py-2"
            >
              <ScaleIcon />
              <span>Khiếu nại của tôi</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem
          variant="destructive"
          onClick={handleLogout}
          className="cursor-pointer py-2"
        >
          <LogOutIcon />
          <span>Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

