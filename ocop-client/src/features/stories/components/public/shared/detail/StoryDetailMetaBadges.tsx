import { CalendarIcon, MapPinIcon } from 'lucide-react'

import {
  getProvinceDisplayName,
  getRegionLabel,
  type VietnamRegion,
} from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

interface StoryDetailMetaBadgesProps {
  region: VietnamRegion | null
  provinceCode: string | null
  publishedAt: string | null
  compact?: boolean
}

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

// Thanh huy hiệu vùng miền, tỉnh thành và ngày xuất bản của bài viết
export function StoryDetailMetaBadges({
  region,
  provinceCode,
  publishedAt,
  compact = false,
}: StoryDetailMetaBadgesProps) {
  const iconClass = compact ? 'size-3' : 'size-3.5'

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2',
        compact ? 'mb-2.5 text-[11px]' : 'mb-3 text-xs',
      )}
    >
      {region && (
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
          {getRegionLabel(region)}
        </span>
      )}
      {provinceCode && (
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <MapPinIcon className={cn(iconClass, 'text-primary')} />
          {getProvinceDisplayName(provinceCode)}
        </span>
      )}
      {publishedAt && (
        <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
          <CalendarIcon className={iconClass} />
          {formatDateVn(publishedAt)}
        </span>
      )}
    </div>
  )
}

