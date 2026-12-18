import type { Coordinates } from './geoapify'
import { MiniMapCanvas } from './MiniMapCanvas'

interface AddressLocationPickerProps {
  value: Coordinates
  onChange: (coords: Coordinates) => void
}

export const AddressLocationPicker = ({ value, onChange }: AddressLocationPickerProps) => {
  return (
    <div className="flex flex-col gap-1.5">
      <MiniMapCanvas coords={value} onSelect={onChange} />
    </div>
  )
}
