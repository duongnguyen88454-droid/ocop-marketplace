import { Outlet } from 'react-router'

import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { SubNavbar } from './SubNavbar'

// Bố cục chính cho trang người dùng gồm thanh điều hướng, thanh tìm kiếm/menu, nội dung và chân trang
export function MainLayout() {
  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-background text-foreground"
    >
      <Navbar />
      <SubNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
