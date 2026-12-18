import type { ChangeEvent } from 'react'

import { Field, FieldError, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import type { HtxFormErrors, HtxFormValues } from '../../types/auth.types'
import { HTX_FIELD_CLASS } from '../../utils/validateHtxForm'

interface HtxAccountFieldsProps {
  values: HtxFormValues
  errors: HtxFormErrors
  disabled: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

// Hiển thị các trường nhập thông tin tài khoản hợp tác xã
export const HtxAccountFields = ({
  values,
  errors,
  disabled,
  onChange,
}: HtxAccountFieldsProps) => {
  return (
    <FieldGroup className="gap-3.5">
      <Field data-invalid={!!errors.fullName}>
        <Input
          id="fullName"
          name="fullName"
          type="text"
          value={values.fullName}
          onChange={onChange}
          aria-invalid={!!errors.fullName}
          placeholder="Họ và tên người đại diện"
          className={HTX_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.fullName && <FieldError>{errors.fullName}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          value={values.email}
          onChange={onChange}
          aria-invalid={!!errors.email}
          placeholder="Email đăng nhập"
          className={HTX_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.email && <FieldError>{errors.email}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.password}>
        <Input
          id="password"
          name="password"
          type="password"
          value={values.password}
          onChange={onChange}
          aria-invalid={!!errors.password}
          placeholder="Mật khẩu (tối thiểu 8 ký tự)"
          className={HTX_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.password && <FieldError>{errors.password}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.phone}>
        <Input
          id="phone"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={onChange}
          aria-invalid={!!errors.phone}
          placeholder="Số điện thoại liên hệ"
          className={HTX_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.phone && <FieldError>{errors.phone}</FieldError>}
      </Field>
    </FieldGroup>
  )
}

