import { useState, type ChangeEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'

import { Field, FieldError, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import type { LoginFormErrors, LoginFormValues } from '../../types/auth.types'
import { LOGIN_FIELD_CLASS } from '../../utils/validateLoginForm'

interface LoginFieldsProps {
  values: LoginFormValues
  errors: LoginFormErrors
  disabled: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

// Hiển thị các trường nhập email và mật khẩu cho form đăng nhập
export const LoginFields = ({ values, errors, disabled, onChange }: LoginFieldsProps) => {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <FieldGroup className="gap-8">
      <Field data-invalid={!!errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={onChange}
          aria-invalid={!!errors.email}
          placeholder="Email đăng nhập"
          className={LOGIN_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.email && <FieldError>{errors.email}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.password}>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={values.password}
            onChange={onChange}
            aria-invalid={!!errors.password}
            placeholder="Mật khẩu"
            className={`${LOGIN_FIELD_CLASS} pr-11`}
            disabled={disabled}
          />

          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <FieldError>{errors.password}</FieldError>}
      </Field>
    </FieldGroup>
  )
}

