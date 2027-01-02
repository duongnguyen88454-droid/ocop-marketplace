import {
  LeafIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { SidebarHeader, useSidebar } from '@/components/ui/sidebar'
import { BRAND } from '@/config/brand'

interface AppSidebarHeaderProps {
  homePath: string
  subtitle: string
}

// Phần đầu Sidebar: khi mở rộng hiện Logo + tên thương hiệu + nút thu gọn; khi thu gọn còn cột icon hiện nút mở rộng gọn gàng
export function AppSidebarHeader({
  homePath,
  subtitle,
}: AppSidebarHeaderProps) {
  const { state, toggleSidebar, isMobile, setOpenMobile } = useSidebar()
  const isCollapsed = !isMobile && state === 'collapsed'

  return (
    <SidebarHeader className="bg-linear-to-r from-primary-bright via-primary to-primary-bright px-3 py-3.5 text-primary-foreground">
      {isCollapsed ? (
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={toggleSidebar}
            title="Mở rộng thanh bên (Ctrl + B)"
            aria-label="Mở rộng thanh bên"
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg bg-primary-light/15 text-primary-foreground transition-colors hover:bg-primary-light/25"
          >
            <PanelLeftOpenIcon className="size-4" />
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            to={homePath}
            onClick={() => {
              if (isMobile) setOpenMobile(false)
            }}
            className="flex min-w-0 items-center gap-2.5"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary shadow-xs">
              <LeafIcon className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm leading-tight font-bold tracking-tight text-primary-foreground">
                {BRAND.name}
              </p>
              <p className="truncate text-xs font-medium text-primary-light/90">
                {subtitle}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={toggleSidebar}
            title="Thu gọn thanh bên (Ctrl + B)"
            aria-label="Thu gọn thanh bên"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary-light/15 text-primary-foreground transition-colors hover:bg-primary-light/25"
          >
            <PanelLeftCloseIcon className="size-4" />
          </button>
        </div>
      )}
    </SidebarHeader>
  )
}
