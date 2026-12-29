import { Link, matchPath, useLocation } from 'react-router'

import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'

import type { SidebarNavItem } from './types'

interface AppSidebarNavProps {
  items: SidebarNavItem[]
  ariaLabel: string
}

// Danh sách liên kết điều hướng dựa trên shadcn/ui SidebarMenu
export function AppSidebarNav({ items, ariaLabel }: AppSidebarNavProps) {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  const menuItems = items.map((item) => {
    const Icon = item.icon
    const isActive = Boolean(
      matchPath({ path: item.to, end: Boolean(item.end) }, pathname),
    )

    return (
      <SidebarMenuItem key={item.to}>
        <SidebarMenuButton
          isActive={isActive}
          tooltip={item.label}
          className="h-10 rounded-xl px-3 font-medium data-active:bg-primary data-active:text-primary-foreground data-active:shadow-xs"
          render={
            <Link
              to={item.to}
              onClick={() => {
                if (isMobile) setOpenMobile(false)
              }}
            />
          }
        >
          <Icon className="size-4 shrink-0" />
          <span>{item.label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    )
  })

  return (
    <SidebarContent aria-label={ariaLabel} className="px-2 py-3">
      <SidebarGroup className="p-0">
        <SidebarGroupContent>
          <SidebarMenu className="gap-1">{menuItems}</SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  )
}
