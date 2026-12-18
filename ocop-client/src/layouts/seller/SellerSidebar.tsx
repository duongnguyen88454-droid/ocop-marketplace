import { Separator } from '@/components/ui/separator'

import { SellerSidebarFooter } from './SellerSidebarFooter'
import { SellerSidebarHeader } from './SellerSidebarHeader'
import { SellerSidebarNav } from './SellerSidebarNav'

interface SellerSidebarProps {
  onCloseMobile?: () => void
}

// Thanh bên điều hướng của giao diện kênh hợp tác xã (HTX)
export function SellerSidebar({ onCloseMobile }: SellerSidebarProps) {
  return (
    <div className="flex h-full flex-col bg-card text-card-foreground">
      <SellerSidebarHeader onCloseMobile={onCloseMobile} />
      <Separator />
      <SellerSidebarNav onNavigate={onCloseMobile} />
      <Separator />
      <SellerSidebarFooter />
    </div>
  )
}

