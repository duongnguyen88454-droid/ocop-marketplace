import { BRAND } from '@/config/brand'

// Chân trang đơn giản cho các trang xác thực
export function AuthFooter() {
  return (
    <footer className="border-t border-primary-hover bg-linear-to-r from-primary via-primary-hover to-primary-bright text-primary-foreground">
      <div className="mx-auto flex min-h-30 max-w-7xl flex-col items-center justify-between gap-3 px-4 py-12 text-sm font-medium sm:flex-row sm:px-6 lg:px-8">
        <span>© 2026 {BRAND.name} — Sàn TMĐT B2B Đặc sản vùng miền.</span>
        <span className="text-primary-light/90">{BRAND.slogan}</span>
      </div>
    </footer>
  )
}
