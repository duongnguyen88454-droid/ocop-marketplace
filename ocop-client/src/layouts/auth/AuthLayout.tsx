import { Outlet } from 'react-router'

import { AuthBannerPanel } from './AuthBannerPanel'
import { AuthFooter } from './AuthFooter'
import { AuthHeader } from './AuthHeader'

// Bố cục chung cho các trang xác thực gồm tiêu đề, banner và biểu mẫu
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AuthHeader />

      <div className="grid min-h-[700px] flex-1 grid-cols-1 lg:grid-cols-12">
        <AuthBannerPanel />

        <main className="flex items-center justify-center px-4 py-8 sm:px-6 lg:col-span-7 lg:px-10">
          <div className="w-full max-w-xl">
            <Outlet />
          </div>
        </main>
      </div>

      <AuthFooter />
    </div>
  )
}
