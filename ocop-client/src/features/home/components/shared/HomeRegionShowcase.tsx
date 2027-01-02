import { Link } from 'react-router'

import {
  VIETNAM_REGION_OPTIONS,
  type VietnamRegion,
} from '@/constants/vietnamProvinces'

const REGION_META: Record<
  VietnamRegion,
  {
    accentClass: string
    provinceCountLabel: string
    highlights: string[]
  }
> = {
  NORTH: {
    accentClass: 'text-primary',
    provinceCountLabel: '15 tỉnh thành',
    highlights: ['Chè Thái Nguyên', 'Mật ong vùng cao', 'Gạo Tây Bắc'],
  },
  CENTRAL: {
    accentClass: 'text-cta',
    provinceCountLabel: '11 tỉnh thành',
    highlights: ['Cà phê Cầu Đất', 'Quế Trà My', 'Trà Ô Long'],
  },
  SOUTH: {
    accentClass: 'text-primary',
    provinceCountLabel: '8 tỉnh thành',
    highlights: ['Gạo miền Tây', 'Mắm Gò Công', 'Bưởi da xanh'],
  },
}

// Khối chọn nhanh Đặc sản 3 Miền Bắc - Trung - Nam (góc gọn rounded-lg, không dùng pill hay icon thừa)
export function HomeRegionShowcase() {
  const regionCards = VIETNAM_REGION_OPTIONS.map((region) => {
    const meta = REGION_META[region.value]

    return (
      <Link
        key={region.value}
        to={`/products?region=${region.value}`}
        className="group flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-sm"
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[11px] font-semibold tracking-wider uppercase ${meta.accentClass}`}
            >
              {meta.provinceCountLabel}
            </span>
            <span className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
              Khám phá
            </span>
          </div>

          <h3 className="text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
            {region.label}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {region.description}
          </p>
        </div>

        <p className="border-t border-border/70 pt-3 text-xs font-medium text-foreground/80">
          {meta.highlights.join(' · ')}
        </p>
      </Link>
    )
  })

  return (
    <section aria-label="Khám phá đặc sản 3 miền" className="space-y-4">
      <div className="flex items-end justify-between gap-2 border-b border-border pb-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Bản đồ đặc sản Việt Nam
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Khám phá đặc sản 3 Miền
          </h2>
        </div>

        <Link
          to="/products"
          className="text-sm font-medium text-primary hover:text-primary-hover hover:underline"
        >
          Xem tất cả
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{regionCards}</div>
    </section>
  )
}
