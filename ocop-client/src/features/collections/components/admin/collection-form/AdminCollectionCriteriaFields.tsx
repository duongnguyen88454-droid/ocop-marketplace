import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import type {
  AdminCollectionFormErrors,
  AdminCollectionFormValues,
} from '../../../types/collection.types'

const OCOP_STAR_OPTIONS = [
  { value: 'ANY', label: 'Không giới hạn' },
  { value: '3', label: '3 sao' },
  { value: '4', label: '4 sao' },
  { value: '5', label: '5 sao' },
]

interface AdminCollectionCriteriaFieldsProps {
  values: AdminCollectionFormValues
  errors: AdminCollectionFormErrors
  isCriteriaLocked: boolean
  onChange: <K extends keyof AdminCollectionFormValues>(
    field: K,
    value: AdminCollectionFormValues[K],
  ) => void
}

// Khối tiêu chí sản phẩm (3 cột ngang sm:col-span-2 theo chuẩn form-layout-01)
export function AdminCollectionCriteriaFields({
  values,
  errors,
  isCriteriaLocked,
  onChange,
}: AdminCollectionCriteriaFieldsProps) {
  const starItems = OCOP_STAR_OPTIONS.map((opt) => (
    <SelectItem key={opt.value} value={opt.value}>
      {opt.label}
    </SelectItem>
  ))

  const selectedStar = values.minOcopStar || 'ANY'

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-6">
      <div className="col-span-full sm:col-span-2">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-min-star">Hạng OCOP tối thiểu</FieldLabel>
          <Select
            disabled={isCriteriaLocked}
            value={selectedStar}
            onValueChange={(next) =>
              onChange('minOcopStar', next === 'ANY' || !next ? '' : next)
            }
          >
            <SelectTrigger id="col-min-star" className="w-full">
              <SelectValue placeholder="Chọn hạng sao" />
            </SelectTrigger>
            <SelectContent>{starItems}</SelectContent>
          </Select>
        </Field>
      </div>

      <div className="col-span-full sm:col-span-2">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-max-per-coop">
            Giới hạn SP / HTX
            <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="col-max-per-coop"
            type="number"
            min={1}
            max={50}
            disabled={isCriteriaLocked}
            value={values.maxProductsPerCoop}
            onChange={(e) => onChange('maxProductsPerCoop', e.target.value)}
            required
          />
          {errors.maxProductsPerCoop && (
            <FieldError>{errors.maxProductsPerCoop}</FieldError>
          )}
        </Field>
      </div>

      <div className="col-span-full sm:col-span-2">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-min-stock">Tồn kho yêu cầu</FieldLabel>
          <Input
            id="col-min-stock"
            type="number"
            min={1}
            disabled={isCriteriaLocked}
            value={values.minAvailableStock}
            onChange={(e) => onChange('minAvailableStock', e.target.value)}
            placeholder="Theo MOQ"
          />
          {errors.minAvailableStock && (
            <FieldError>{errors.minAvailableStock}</FieldError>
          )}
        </Field>
      </div>
    </div>
  )
}

