import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import type {
  AdminCollectionFormErrors,
  AdminCollectionFormValues,
} from '../../../types/collection.types'

interface AdminCollectionScheduleFieldsProps {
  values: AdminCollectionFormValues
  errors: AdminCollectionFormErrors
  isCriteriaLocked: boolean
  onChange: <K extends keyof AdminCollectionFormValues>(
    field: K,
    value: AdminCollectionFormValues[K],
  ) => void
}

// Khối thời gian mở đăng ký HTX & thời gian lên sóng theo grid 6 cột của form-layout-01
export function AdminCollectionScheduleFields({
  values,
  errors,
  isCriteriaLocked,
  onChange,
}: AdminCollectionScheduleFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-6">
      <div className="col-span-full sm:col-span-3">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-reg-start">
            Mở đăng ký HTX
            <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="col-reg-start"
            type="datetime-local"
            disabled={isCriteriaLocked}
            value={values.registrationStart}
            onChange={(e) => onChange('registrationStart', e.target.value)}
            required
          />
          {errors.registrationStart && (
            <FieldError>{errors.registrationStart}</FieldError>
          )}
        </Field>
      </div>

      <div className="col-span-full sm:col-span-3">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-reg-deadline">
            Hạn chót đăng ký
            <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="col-reg-deadline"
            type="datetime-local"
            value={values.registrationDeadline}
            onChange={(e) => onChange('registrationDeadline', e.target.value)}
            required
          />
          {errors.registrationDeadline && (
            <FieldError>{errors.registrationDeadline}</FieldError>
          )}
        </Field>
      </div>

      <div className="col-span-full sm:col-span-3">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-start-date">
            Ngày lên sóng
            <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="col-start-date"
            type="datetime-local"
            disabled={isCriteriaLocked}
            value={values.startDate}
            onChange={(e) => onChange('startDate', e.target.value)}
            required
          />
          {errors.startDate && <FieldError>{errors.startDate}</FieldError>}
        </Field>
      </div>

      <div className="col-span-full sm:col-span-3">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-end-date">
            Ngày kết thúc
            <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="col-end-date"
            type="datetime-local"
            value={values.endDate}
            onChange={(e) => onChange('endDate', e.target.value)}
            required
          />
          {errors.endDate && <FieldError>{errors.endDate}</FieldError>}
        </Field>
      </div>
    </div>
  )
}

