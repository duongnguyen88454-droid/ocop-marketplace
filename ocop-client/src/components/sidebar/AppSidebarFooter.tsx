import { LogOutIcon, UserIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { Button } from '@/components/ui/button'
import { SidebarFooter, useSidebar } from '@/components/ui/sidebar'
import { selectCurrentUser, useLogout } from '@/features/auth'

interface AppSidebarFooterProps {
  fallbackName: string
  fallbackEmail: string
}

// Phần chân Sidebar: mở rộng hiện đầy đủ thông tin tài khoản, thu gọn còn nút đăng xuất gọn gàng giữa cột icon
export function AppSidebarFooter({
  fallbackName,
  fallbackEmail,
}: AppSidebarFooterProps) {
  const user = useAppSelector(selectCurrentUser)
  const { logout } = useLogout()
  const navigate = useNavigate()
  const { state, isMobile } = useSidebar()
  const isCollapsed = !isMobile && state === 'collapsed'

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <SidebarFooter className="border-t border-sidebar-border p-2.5">
      {isCollapsed ? (
        <div className="flex items-center justify-center">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            title={`Đăng xuất (${user?.fullName ?? fallbackName})`}
            aria-label="Đăng xuất"
            className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOutIcon className="size-4" />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <UserIcon className="size-4" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {user?.fullName ?? fallbackName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email ?? fallbackEmail}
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
      )}
    </SidebarFooter>
  )
}
