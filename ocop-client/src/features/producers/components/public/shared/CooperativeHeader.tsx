import { Building2Icon } from 'lucide-react'

import backgroundWebsite from '@/assets/images/background_website.jpeg'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { PublicCooperativeProfile } from '../../../types/publicCooperative.types'

interface CooperativeHeaderProps {
  cooperative: PublicCooperativeProfile
  avatarUrl?: string | null
}

// Lớp Header của trang HTX: ảnh bìa ruộng bậc thang phía trên, avatar tròn lớn nổi đè lên mép bìa và tên HTX kế bên phải
export function CooperativeHeader({
  cooperative,
  avatarUrl,
}: CooperativeHeaderProps) {
  return (
    <header className="bg-card">
      <div
        className="h-44 w-full bg-cover bg-center bg-no-repeat sm:h-52"
        style={{ backgroundImage: `url(${backgroundWebsite})` }}
      />

      <div className="px-6 pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-5">
            <Avatar className="relative z-10 -mt-16 !size-32 shrink-0 border-4 border-card bg-card shadow-md sm:-mt-20 sm:!size-36">
              {avatarUrl && (
                <AvatarImage
                  src={avatarUrl}
                  alt={cooperative.cooperativeName}
                />
              )}
              <AvatarFallback className="bg-primary-light text-primary">
                <Building2Icon className="size-12" />
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 pt-3 pb-1">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {cooperative.cooperativeName}
                </h1>
              </div>

              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-neutral-600">
                <span>
                  <strong className="font-semibold">
                    {cooperative.totalProducts}
                  </strong>{' '}
                  sản phẩm
                </span>
                <span>-</span>
                <span>
                  Đánh giá{' '}
                  <strong className="font-semibold">
                    {cooperative.avgRating !== null
                      ? `${cooperative.avgRating.toFixed(1)} ★`
                      : 'Chưa có'}
                  </strong>
                </span>
                <span>-</span>
                <span>
                  Đã bán{' '}
                  <strong className="font-semibold">
                    {cooperative.totalSoldCount.toLocaleString('vi-VN')}
                  </strong>
                </span>
                <span>-</span>
                <span className="font-semibold">
                  {getProvinceDisplayName(cooperative.provinceCode)}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
