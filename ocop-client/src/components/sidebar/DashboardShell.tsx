import type { ReactNode } from 'react'
import { Outlet } from 'react-router'

import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'

import { AppSidebarFooter } from './AppSidebarFooter'
import { AppSidebarHeader } from './AppSidebarHeader'
import { AppSidebarNav } from './AppSidebarNav'
import type { SidebarNavItem } from '@/types'

interface DashboardShellProps {
  homePath: string
  subtitle: string
  mobileBarTitle: string
  navAriaLabel: string
  navItems: SidebarNavItem[]
  fallbackUserName: string
  fallbackUserEmail: string
  /** Khi cần giữ khung Sidebar/Header hiện ngay và chỉ thay phần nội dung chính bằng Skeleton */
  contentOverride?: ReactNode
}

// Khung layout dùng chung cho Admin & Kênh HTX xây trên shadcn/ui Sidebar (thu gọn thành cột icon giống React Pro Sidebar, không che nội dung)
export function DashboardShell({
  homePath,
  subtitle,
  mobileBarTitle,
  navAriaLabel,
  navItems,
  fallbackUserName,
  fallbackUserEmail,
  contentOverride,
}: DashboardShellProps) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <AppSidebarHeader homePath={homePath} subtitle={subtitle} />
          <AppSidebarNav items={navItems} ariaLabel={navAriaLabel} />
          <AppSidebarFooter
            fallbackName={fallbackUserName}
            fallbackEmail={fallbackUserEmail}
          />
          <SidebarRail />
        </Sidebar>

        <SidebarInset className="min-w-0 bg-background">
          {/* Mobile Top Bar */}
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card px-4 py-3 md:hidden">
            <SidebarTrigger aria-label="Mở menu điều hướng" />
            <span className="text-sm font-bold text-foreground">
              {mobileBarTitle}
            </span>
          </header>

          <main className="flex flex-1 flex-col">
            {contentOverride ?? <Outlet />}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
