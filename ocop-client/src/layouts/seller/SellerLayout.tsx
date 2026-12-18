import { useState } from 'react'
import { MenuIcon } from 'lucide-react'
import { Outlet } from 'react-router'

import { Button } from '@/components/ui/button'
import { BRAND } from '@/config/brand'

import { SellerSidebar } from './SellerSidebar'

// Bố cục chính cho trang người bán (HTX) gồm thanh bên và vùng nội dung
export function SellerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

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

