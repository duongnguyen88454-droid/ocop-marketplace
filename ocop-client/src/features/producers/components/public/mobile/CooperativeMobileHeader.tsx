import { ArrowLeftIcon, Building2Icon, MapPinIcon, StarIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import backgroundWebsite from '@/assets/images/background_website.jpeg'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { PublicCooperativeProfile } from '../../../types/publicCooperative.types'

interface CooperativeMobileHeaderProps {
  cooperative: PublicCooperativeProfile
  avatarUrl?: string | null
}

// Header Gian hàng HTX trên Mobile: ảnh bìa + nút Back + avatar nổi đè mép bìa + 3 chỉ số nổi bật
export function CooperativeMobileHeader({
  cooperative,
  avatarUrl,
}: CooperativeMobileHeaderProps) {
  const navigate = useNavigate()

  return (
    <header className="bg-card">
      <div
        className="relative h-32 w-full bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${backgroundWebsite})` }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Quay lại"
          className="absolute top-3 left-3 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs"
        >
          <ArrowLeftIcon className="size-4" />
        </button>
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-end gap-3.5">
          <Avatar className="relative z-10 -mt-10 !size-20 shrink-0 border-4 border-card bg-card shadow-md">
            {avatarUrl && (
              <AvatarImage
                src={avatarUrl}
                alt={cooperative.cooperativeName}
              />
            )}
            <AvatarFallback className="bg-primary-light text-primary">
              <Building2Icon className="size-8" />
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 pt-2">
            <h1 className="line-clamp-2 text-lg leading-snug font-bold tracking-tight text-foreground">
              {cooperative.cooperativeName}
            </h1>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPinIcon className="size-3.5 shrink-0" />
              <span className="truncate">
                {getProvinceDisplayName(cooperative.provinceCode)}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 divide-x divide-border/70 rounded-xl bg-background py-2.5 text-center">
          <div>
            <p className="text-sm font-bold text-foreground tabular-nums">
              {cooperative.totalProducts}
            </p>
            <p className="text-[11px] text-muted-foreground">Sản phẩm</p>
          </div>
          <div>
            <p className="inline-flex items-center justify-center gap-0.5 text-sm font-bold text-foreground tabular-nums">
              <span>
                {cooperative.avgRating !== null
                  ? cooperative.avgRating.toFixed(1)
                  : '—'}
              </span>
              <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
            </p>
            <p className="text-[11px] text-muted-foreground">Đánh giá</p>
          </div>
          <div>
            <p className="text-sm font-bold text-foreground tabular-nums">
              {cooperative.totalSoldCount.toLocaleString('vi-VN')}
            </p>
            <p className="text-[11px] text-muted-foreground">Đã bán</p>
          </div>
        </div>
      </div>
    </header>
  )
}

