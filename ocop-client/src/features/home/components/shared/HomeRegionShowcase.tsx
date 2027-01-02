import { ArrowRightIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  VIETNAM_REGION_OPTIONS,
  type VietnamRegion,
} from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

const REGION_CARD_STYLE: Record<
  VietnamRegion,
  {
    surfaceClass: string
    badgeClass: string
    provinceCountLabel: string
    highlights: string[]
  }
> = {
  NORTH: {
    surfaceClass:
      'bg-gradient-to-br from-emerald-50/90 via-card to-card ring-1 ring-emerald-700/12',
    badgeClass: 'bg-emerald-700/10 text-emerald-800',
    provinceCountLabel: '15 tỉnh thành',
    highlights: ['Chè Thái Nguyên', 'Mật ong vùng cao', 'Gạo Tây Bắc'],
  },
  CENTRAL: {
    surfaceClass:
      'bg-gradient-to-br from-amber-50/85 via-card to-card ring-1 ring-[#A6822A]/18',
    badgeClass: 'bg-[#A6822A]/14 text-[#8c6b1c]',
    provinceCountLabel: '11 tỉnh thành',
    highlights: ['Cà phê Cầu Đất', 'Quế Trà My', 'Trà Ô Long'],
  },
  SOUTH: {
    surfaceClass:
      'bg-gradient-to-br from-lime-50/85 via-card to-card ring-1 ring-primary/15',
    badgeClass: 'bg-primary/12 text-primary',
    provinceCountLabel: '8 tỉnh thành',
    highlights: ['Gạo miền Tây', 'Mắm Gò Công', 'Bưởi da xanh'],
  },
}

// Khối chọn nhanh Đặc sản 3 Miền Bắc - Trung - Nam kiểu Bento Category Cards
export function HomeRegionShowcase() {
  const regionCards = VIETNAM_REGION_OPTIONS.map((region) => {
    const meta = REGION_CARD_STYLE[region.value]
    const highlightChips = meta.highlights.map((item) => (
      <span
        key={item}
        className="rounded-md bg-background/85 px-2 py-0.5 text-[11px] font-medium text-foreground/80"
      >
        {item}
      </span>
    ))

    return (
      <Link
        key={region.value}
        to={`/products?region=${region.value}`}
        className={cn(
          'group flex flex-col justify-between gap-4 rounded-2xl p-5 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md',
          meta.surfaceClass,
        )}
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                meta.badgeClass,
              )}
            >
              <MapPinIcon className="size-3 shrink-0" />
              <span>{meta.provinceCountLabel}</span>
            </span>

            <span className="flex size-8 items-center justify-center rounded-full bg-card text-primary shadow-xs transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRightIcon className="size-4" />
            </span>
          </div>

          <div>
            <h3 className="text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
              {region.label}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {region.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">{highlightChips}</div>
      </Link>
    )
  })

  return (
    <section aria-label="Khám phá đặc sản 3 miền" className="space-y-4">
      <div className="flex items-end justify-between gap-2">
        <div>
          <span className="text-xs font-semibold tracking-wide text-primary uppercase">
            Bản đồ đặc sản Việt Nam
          </span>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Khám phá đặc sản 3 Miền
          </h2>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
        >
          <span>Xem tất cả</span>
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{regionCards}</div>
    </section>
  )
}
