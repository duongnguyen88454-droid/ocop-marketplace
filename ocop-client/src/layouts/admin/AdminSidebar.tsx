import { Separator } from '@/components/ui/separator'

import { AdminSidebarFooter } from './AdminSidebarFooter'
import { AdminSidebarHeader } from './AdminSidebarHeader'
import { AdminSidebarNav } from './AdminSidebarNav'

interface AdminSidebarProps {
  onCloseMobile?: () => void
}

// Thanh bên điều hướng của giao diện quản trị
export function AdminSidebar({ onCloseMobile }: AdminSidebarProps) {
  return (
    <div className="flex h-full flex-col bg-card text-card-foreground">
      <AdminSidebarHeader onCloseMobile={onCloseMobile} />
      <Separator />
      <AdminSidebarNav onNavigate={onCloseMobile} />
      <Separator />
      <AdminSidebarFooter />
    </div>
  )
}
