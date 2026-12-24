import { Outlet } from 'react-router'

import backgroundWebsite from '@/assets/images/background_website.jpeg'

import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { SubNavbar } from './SubNavbar'

interface MainLayoutProps {
  /** Bật chế độ nền trắng tràn toàn màn hình (không phủ ảnh nền ruộng bậc thang — dùng cho trang 404) */
  plain?: boolean
}

// Bố cục chính: giữ Navbar, SubNavbar, Footer; mặc định phủ ảnh nền ruộng bậc thang ngoài khung nội dung max-w-7xl
export function MainLayout({ plain = false }: MainLayoutProps) {
  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-background text-foreground"
    >
      <Navbar />
      <SubNavbar />

      {plain ? (
        <main className="flex flex-1 flex-col bg-card">
          <Outlet />
        </main>
      ) : (
        <main
          className="relative flex flex-1 flex-col bg-cover bg-fixed bg-center bg-no-repeat pt-2.5"
          style={{ backgroundImage: `url(${backgroundWebsite})` }}
        >
          {/* Lớp phủ cực nhẹ ở vùng viền ngoài để giữ ảnh background_website rõ nét gần ảnh gốc */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-background/15"
          />

          {/* Khung nội dung chính (max-w-7xl): nền kem gạo bán trong suốt + gradient nhẹ để thấy thoáng ảnh phía sau */}
          <div
            className="relative mx-auto w-full max-w-7xl flex-1 rounded-t-sm border-x border-t border-border/70 bg-background/80 shadow-lg backdrop-blur-[2px]"
            style={{
              backgroundImage:
                'radial-gradient(ellipse at top left, rgba(232,245,233,0.55) 0%, transparent 48%), radial-gradient(ellipse at bottom right, rgba(254,243,199,0.45) 0%, transparent 50%)',
            }}
          >
            <Outlet />
          </div>
        </main>
      )}
      <Footer />
    </div>
  )
}
