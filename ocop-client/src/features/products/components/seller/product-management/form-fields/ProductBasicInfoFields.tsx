import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ProductBasicInfoFieldsProps {
  idPrefix: string
  name: string
  description: string
  weightKg: string
  isPerishable: boolean
  disabled?: boolean
  onNameChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onWeightKgChange: (value: string) => void
  onIsPerishableChange: (checked: boolean) => void
}

// Khối nhập thông tin cơ bản của sản phẩm (dùng chung cho Thêm mới và Chỉnh sửa)
export function ProductBasicInfoFields({
  idPrefix,
  name,
  description,
  weightKg,
  isPerishable,
  disabled = false,
  onNameChange,
  onDescriptionChange,
  onWeightKgChange,
  onIsPerishableChange,
}: ProductBasicInfoFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
      <div className="flex flex-col gap-1.5 sm:col-span-6">
        <Label htmlFor={`${idPrefix}-name`}>
          Tên sản phẩm <span className="text-destructive">*</span>
        </Label>
        <Input
          id={`${idPrefix}-name`}
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Nhập tên của sản phẩm"
          disabled={disabled}
        />
      </div>

      <div className="flex flex-col gap-1.5 sm:col-span-3">
        <Label htmlFor={`${idPrefix}-weight`}>
          Khối lượng (kg) <span className="text-destructive">*</span>
        </Label>
        <Input
          id={`${idPrefix}-weight`}
          type="number"
          step="0.1"
          min="0.1"
          value={weightKg}
          onChange={(event) => onWeightKgChange(event.target.value)}
          disabled={disabled}
        />
      </div>

      <div className="flex items-end pb-2 sm:col-span-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={isPerishable}
            onChange={(event) => onIsPerishableChange(event.target.checked)}
            disabled={disabled}
            className="size-4 accent-primary"
          />
          <span>Hàng tươi sống</span>
        </label>
      </div>

      <div className="flex flex-col gap-1.5 sm:col-span-12">
        <Label htmlFor={`${idPrefix}-desc`}>
          Mô tả sản phẩm <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id={`${idPrefix}-desc`}
          rows={2}
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder="Mô tả nguồn gốc, quy cách đóng gói, bảo quản..."
          disabled={disabled}
        />
      </div>
    </div>
  )
}

