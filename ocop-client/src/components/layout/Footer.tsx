import { LeafIcon } from 'lucide-react'

import backgroundFooter from '@/assets/images/background_footer.webp'
import { Separator } from '@/components/ui/separator'
import { BRAND } from '@/config/brand'

export function Footer() {
  return (
    <footer
      className="relative overflow-hidden border-t border-border bg-cover bg-bottom bg-no-repeat text-foreground"
      style={{ backgroundImage: `url(${backgroundFooter})` }}
    >
      {/* Subtle top scrim so text stays crisp while keeping the countryside artwork visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-background/90 via-background/60 to-background/25"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand column */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <LeafIcon className="size-4" />
              </div>
              <span className="text-base font-bold text-primary">
                {BRAND.name}
              </span>
            </div>
            <p className="text-sm font-medium text-primary">{BRAND.slogan}</p>
            <p className="text-sm leading-relaxed text-foreground/85">
              Cầu nối thương mại điện tử sỉ trực tiếp giữa Hợp tác xã sản xuất
              đặc sản vùng miền đạt chuẩn OCOP với doanh nghiệp thu mua toàn
              quốc.
            </p>
          </div>

          {/* Buyer */}
          <div className="flex flex-col gap-2 text-sm">
            <h3 className="font-semibold text-primary">Bên mua sỉ</h3>
            <span className="text-foreground/85">
              Bảng giá bậc thang &amp; MOQ
            </span>
            <span className="text-foreground/85">Tách đơn đa Hợp tác xã</span>
            <span className="text-foreground/85">
              Bảo vệ thanh toán Escrow 48h
            </span>
          </div>

          {/* HTX */}
          <div className="flex flex-col gap-2 text-sm">
            <h3 className="font-semibold text-primary">Hợp tác xã</h3>
            <span className="text-foreground/85">
              Đăng ký gian hàng &amp; OCOP
            </span>
            <span className="text-foreground/85">
              Quản lý lô hàng FIFO / FEFO
            </span>
            <span className="text-foreground/85">
              Truy xuất QR &amp; Vận đơn Bar Code
            </span>
          </div>

          {/* Logistics & Trust */}
          <div className="flex flex-col gap-2 text-sm">
            <h3 className="font-semibold text-primary">
              Vận hành &amp; Minh bạch
            </h3>
            <span className="text-foreground/85">
              Giao 3PL nội vùng (&le; 80 km)
            </span>
            <span className="text-foreground/85">
              Gom chuyến xe lạnh liên tỉnh (&gt; 80 km)
            </span>
            <span className="text-foreground/85">
              Giải quyết khiếu nại trực tuyến (ODR)
            </span>
          </div>
        </div>

        <Separator className="my-6 bg-primary/20" />

        <div className="flex flex-col items-center justify-between gap-2 text-xs font-medium text-foreground/90 sm:flex-row">
          <span>© 2026 {BRAND.name} — Sàn TMĐT B2B Đặc sản vùng miền.</span>
          <span>{BRAND.slogan}</span>
        </div>
      </div>
    </footer>
  )
}
