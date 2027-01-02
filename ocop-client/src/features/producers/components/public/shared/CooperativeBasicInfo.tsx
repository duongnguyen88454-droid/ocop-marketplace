import {
  BadgeCheckIcon,
  CalendarIcon,
  MapPinIcon,
  PackageIcon,
} from 'lucide-react'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { PublicCooperativeProfile } from '../../../types/publicCooperative.types'

interface CooperativeBasicInfoProps {
  cooperative: PublicCooperativeProfile
}

// Khối thông tin cơ bản & xác thực pháp lý của HTX (cột phải trong tab Câu chuyện)
export function CooperativeBasicInfo({
  cooperative,
}: CooperativeBasicInfoProps) {
  const joinedDate = new Date(cooperative.createdAt).toLocaleDateString('vi-VN')

  return (
    <aside className="space-y-4 rounded-xl bg-background/70 p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">
          Thông tin Hợp tác xã
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          <BadgeCheckIcon className="size-3.5" />
          Đã xác thực
        </span>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-start gap-3 rounded-xl bg-card p-3.5 shadow-xs">
          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Địa chỉ vùng nguyên liệu
            </p>
            <p className="mt-0.5 font-medium text-foreground">
              {cooperative.address}
            </p>
            <p className="text-xs text-muted-foreground">
              Khu vực: {getProvinceDisplayName(cooperative.provinceCode, false)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-card p-3.5 shadow-xs">
          <PackageIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Danh mục đang mở bán
            </p>
            <p className="mt-0.5 font-medium text-foreground">
              {cooperative.totalProducts} sản phẩm đạt chuẩn OCOP
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-card p-3.5 shadow-xs">
          <CalendarIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Ngày tham gia sàn OCOP
            </p>
            <p className="mt-0.5 font-medium text-foreground">{joinedDate}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

