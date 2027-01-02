import { lazy, Suspense } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import type { Coordinates } from '@/types/geo.types'

// Tải lười bản đồ Leaflet (162 KB) chỉ khi người dùng thực sự cần hiển thị bản đồ chọn tọa độ
const LazyMiniMapCanvas = lazy(() =>
  import('./MiniMapCanvas').then((m) => ({ default: m.MiniMapCanvas })),
)

interface AddressLocationPickerProps {
  value: Coordinates
  onChange: (coords: Coordinates) => void
}

// Component chọn tọa độ vị trí trên bản đồ thu nhỏ
export const AddressLocationPicker = ({
  value,
  onChange,
}: AddressLocationPickerProps) => {
  return (
    <div className="flex flex-col gap-1.5">
      <Suspense
        fallback={<Skeleton className="h-[260px] w-full rounded-xl" />}
      >
        <LazyMiniMapCanvas coords={value} onSelect={onChange} />
      </Suspense>
    </div>
  )
}
