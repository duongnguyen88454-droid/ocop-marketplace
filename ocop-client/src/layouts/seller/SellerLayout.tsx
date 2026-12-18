import { useEffect, useState } from 'react'
import { MenuIcon } from 'lucide-react'
import { Navigate, Outlet } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { PageLoader } from '@/components/feedback'
import { Button } from '@/components/ui/button'
import { BRAND } from '@/config/brand'
import {
  clearCachedUser,
  selectCurrentUser,
  setCachedUser,
} from '@/features/auth'
import { getMyHtxApplication } from '@/features/producers'
import type { ApprovalStatus } from '@/utils'

import { SellerSidebar } from './SellerSidebar'

// Bố cục chính cho trang người bán (HTX): kiểm tra trạng thái duyệt trước khi cho vào Kênh HTX
export function SellerLayout() {
  const user = useAppSelector(selectCurrentUser)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus | null>(
    null,
  )
  const [isChecking, setIsChecking] = useState(true)

  // Kiểm tra trạng thái hồ sơ HTX; chỉ lưu cache user khi đã APPROVED, còn PENDING/REJECTED thì xóa cache và chuyển về /seller/application
  useEffect(() => {
    let cancelled = false

    const checkStatus = async () => {
      try {
        const application = await getMyHtxApplication()
        if (!cancelled) {
          if (application.approvalStatus === 'APPROVED') {
            if (user) setCachedUser(user)
          } else {
            clearCachedUser()
          }
          setApprovalStatus(application.approvalStatus)
        }
      } catch {
        if (!cancelled) {
          clearCachedUser()
          setApprovalStatus('PENDING')
        }
      } finally {
        if (!cancelled) {
          setIsChecking(false)
        }
      }
    }

    void checkStatus()
    return () => {
      cancelled = true
    }
  }, [user])

  if (isChecking) {
    return <PageLoader />
  }

  if (approvalStatus !== 'APPROVED') {
    return <Navigate to="/seller/application" replace />
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border lg:block">
        <SellerSidebar />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[80vw] border-r border-border shadow-xl">
            <SellerSidebar onCloseMobile={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Right Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card px-4 py-3 lg:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Mở menu kênh HTX"
          >
            <MenuIcon className="size-5" />
          </Button>
          <span className="text-sm font-bold text-foreground">
            {BRAND.name} — Kênh HTX
          </span>
        </header>

        <main className="flex flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
