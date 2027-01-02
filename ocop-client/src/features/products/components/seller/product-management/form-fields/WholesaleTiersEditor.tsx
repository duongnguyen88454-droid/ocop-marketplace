import { PlusIcon, Trash2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { WholesaleTierItem } from '../../../../types/product.types'

interface WholesaleTiersEditorProps {
  tiers: WholesaleTierItem[]
  disabled?: boolean
  hideLabel?: boolean
  onChange: (nextTiers: WholesaleTierItem[]) => void
}

// Bộ nhập bảng giá bán sỉ bậc thang dùng chung cho form Thêm và Sửa sản phẩm
export function WholesaleTiersEditor({
  tiers,
  disabled = false,
  hideLabel = false,
  onChange,
}: WholesaleTiersEditorProps) {
  // Thêm 1 bậc giá mới với số lượng gợi ý tăng dần
  const handleAddTier = () => {
    const last = tiers[tiers.length - 1]
    const nextQty = last ? last.minQuantity + 10 : 10
    const nextPrice = last ? Math.max(1000, last.unitPrice - 5000) : 100000
    onChange([...tiers, { minQuantity: nextQty, unitPrice: nextPrice }])
  }

  // Xóa 1 bậc giá (giữ lại tối thiểu 1 bậc)
  const handleRemoveTier = (index: number) => {
    if (tiers.length <= 1) return
    onChange(tiers.filter((_, i) => i !== index))
  }

  // Cập nhật minQuantity hoặc unitPrice tại dòng tương ứng
  const handleUpdateTier = (
    index: number,
    field: keyof WholesaleTierItem,
    rawValue: string,
  ) => {
    const parsed = Number(rawValue)
    const nextTiers = tiers.map((tier, i) =>
      i === index ? { ...tier, [field]: Number.isNaN(parsed) ? 0 : parsed } : tier,
    )
    onChange(nextTiers)
  }

  const tierRows = tiers.map((tier, index) => (
    <div key={index} className="grid grid-cols-12 items-end gap-2">
      <div className="col-span-5 flex flex-col gap-1">
        <Label className="text-xs text-muted-foreground">
          SL tối thiểu {index === 0 ? '(MOQ)' : ''}
        </Label>
        <Input
          type="number"
          min={1}
          value={tier.minQuantity || ''}
          onChange={(event) =>
            handleUpdateTier(index, 'minQuantity', event.target.value)
          }
          disabled={disabled}
        />
      </div>

      <div className="col-span-5 flex flex-col gap-1">
        <Label className="text-xs text-muted-foreground">Đơn giá (VNĐ)</Label>
        <Input
          type="number"
          min={1}
          value={tier.unitPrice || ''}
          onChange={(event) =>
            handleUpdateTier(index, 'unitPrice', event.target.value)
          }
          disabled={disabled}
        />
      </div>

      <div className="col-span-2 flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled || tiers.length <= 1}
          onClick={() => handleRemoveTier(index)}
          aria-label="Xóa bậc giá"
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2Icon className="size-4" />
        </Button>
      </div>
    </div>
  ))

  return (
    <div className="flex flex-col gap-2.5">
      <div
        className={`flex items-center ${hideLabel ? 'justify-end' : 'justify-between'}`}
      >
        {!hideLabel && (
          <Label className="text-sm font-medium">
            Bảng giá bán sỉ bậc thang{' '}
            <span className="text-destructive">*</span>
          </Label>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={handleAddTier}
          className="gap-1"
        >
          <PlusIcon className="size-3.5" />
          <span>Thêm bậc giá</span>
        </Button>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3">
        {tierRows}
        <p className="text-xs text-muted-foreground">
          Mốc số lượng nhỏ nhất là MOQ. Số lượng tăng thì đơn giá không được tăng.
        </p>
      </div>
    </div>
  )
}

