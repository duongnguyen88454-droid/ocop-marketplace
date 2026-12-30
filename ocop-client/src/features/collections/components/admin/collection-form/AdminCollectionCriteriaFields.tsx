import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { AdminCollectionFormValues } from '../../../types/collection.types'

interface AdminCollectionCriteriaFieldsProps {
  isEditMode: boolean
  values: Pick<
    AdminCollectionFormValues,
    'maxProductsPerCoop' | 'minOcopStar' | 'minAvailableStock'
  >
  onChange: <K extends keyof AdminCollectionFormValues>(
    field: K,
    value: AdminCollectionFormValues[K],
  ) => void
}

// Khối cấu hình 3 tiêu chí tham gia dành cho HTX (Tối đa SP, Sao OCOP, Tồn kho)
export function AdminCollectionCriteriaFields({
  isEditMode,
  values,
  onChange,
}: AdminCollectionCriteriaFieldsProps) {
  return (
    <div className="space-y-3 border-t border-border/60 pt-4">
      <p className="text-xs font-bold text-foreground">
        Tiêu chí sản phẩm HTX tham gia
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="col-max-sp" className="text-[11px] font-semibold">
            Tối đa SP / HTX
          </Label>
          <Input
            id="col-max-sp"
            type="number"
            min={1}
            max={50}
            value={values.maxProductsPerCoop}
            disabled={isEditMode}
            onChange={(e) => onChange('maxProductsPerCoop', e.target.value)}
            className="h-9 rounded-xl text-xs tabular-nums"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="col-min-star" className="text-[11px] font-semibold">
            Sao OCOP tối thiểu
          </Label>
          <select
            id="col-min-star"
            value={values.minOcopStar}
            disabled={isEditMode}
            onChange={(e) => onChange('minOcopStar', e.target.value)}
            className="h-9 w-full rounded-xl border border-input bg-card px-2.5 text-xs font-medium text-foreground disabled:opacity-60"
          >
            <option value="">Tất cả (≥ 3★)</option>
            <option value="3">Từ 3★ OCOP</option>
            <option value="4">Từ 4★ OCOP</option>
            <option value="5">Chỉ 5★ OCOP</option>
          </select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="col-min-stock" className="text-[11px] font-semibold">
            Tồn kho tối thiểu
          </Label>
          <Input
            id="col-min-stock"
            type="number"
            min={1}
            value={values.minAvailableStock}
            disabled={isEditMode}
            onChange={(e) => onChange('minAvailableStock', e.target.value)}
            placeholder="Theo MOQ"
            className="h-9 rounded-xl text-xs tabular-nums"
          />
        </div>
      </div>
    </div>
  )
}

