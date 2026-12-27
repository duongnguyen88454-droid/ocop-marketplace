import { ArrowRightIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import { VIETNAM_REGION_OPTIONS } from '@/constants/vietnamProvinces'

// Khối chọn nhanh Đặc sản 3 Miền Bắc - Trung - Nam trên Trang chủ
export function HomeRegionShowcase() {
  const regionCards = VIETNAM_REGION_OPTIONS.map((region) => (
    <Link
      key={region.value}
      to={`/products?region=${region.value}`}
      className="group flex items-start justify-between gap-3 rounded-xl bg-card p-4 shadow-xs transition-shadow hover:shadow-sm"
    >
      <div className="min-w-0 space-y-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <MapPinIcon className="size-3.5 shrink-0" />
          <span>Đặc sản vùng miền</span>
        </span>
        <h3 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
          {region.label}
        </h3>
        <p className="line-clamp-2 text-xs text-muted-foreground">
          {region.description}
        </p>
      </div>

      <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:translate-x-0.5">
        <ArrowRightIcon className="size-4" />
      </span>
    </Link>
  ))

  return (
    <section aria-label="Khám phá đặc sản 3 miền" className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-foreground sm:text-xl">
          Khám phá đặc sản 3 Miền
        </h2>
        <Link
          to="/products"
          className="text-xs font-medium text-primary hover:underline sm:text-sm"
        >
          Xem tất cả →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{regionCards}</div>
    </section>
  )
}

