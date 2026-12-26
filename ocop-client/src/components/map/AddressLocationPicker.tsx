import type { Coordinates } from '@/types/geo.types'
import { MiniMapCanvas } from './MiniMapCanvas'

interface AddressLocationPickerProps {
  value: Coordinates
  onChange: (coords: Coordinates) => void
}

// Component chọn tọa độ vị trí trên bản đồ thu nhỏ
export const AddressLocationPicker = ({ value, onChange }: AddressLocationPickerProps) => {
  return (
    <div className="flex flex-col gap-1.5">
      <MiniMapCanvas coords={value} onSelect={onChange} />
    </div>
  )
}
