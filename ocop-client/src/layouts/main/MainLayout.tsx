import { Outlet } from 'react-router'

import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { SubNavbar } from './SubNavbar'

interface MainLayoutProps {
  /** Bật chế độ nền trắng tinh tràn toàn màn hình (dùng cho trang 404) */
  plain?: boolean
}

// Bố cục chính cho các trang mua hàng: nền trắng ngà đồng nhất, không trong suốt, tách khối bằng khoảng trắng
export function MainLayout({ plain = false }: MainLayoutProps) {
  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-background text-foreground"
    >
      <Navbar />
      <SubNavbar />

      <main className={plain ? 'flex flex-1 flex-col bg-card' : 'flex-1 bg-background'}>
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
