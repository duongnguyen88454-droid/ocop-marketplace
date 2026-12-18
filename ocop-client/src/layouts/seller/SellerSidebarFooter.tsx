import { LogOutIcon, UserIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { Button } from '@/components/ui/button'
import { selectCurrentUser, useLogout } from '@/features/auth'

// Phần chân thanh bên kênh HTX hiển thị thông tin tài khoản và nút đăng xuất
export function SellerSidebarFooter() {
  const user = useAppSelector(selectCurrentUser)
  const { logout } = useLogout()
  const navigate = useNavigate()

  // Xử lý đăng xuất và chuyển hướng về trang đăng nhập
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="p-3">
      <div className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <UserIcon className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {user?.fullName ?? 'Hợp tác xã'}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user?.email ?? 'HTX'}
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          title="Đăng xuất"
          aria-label="Đăng xuất"
          className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOutIcon className="size-4" />
        </Button>
      </div>
    </div>
  )
}

