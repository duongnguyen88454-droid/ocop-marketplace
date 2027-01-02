import type { FormEvent } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

import { BUYER_FIELD_CLASS } from '../../utils/validateBuyerForm'

interface ForgotPasswordEmailStepProps {
  email: string
  error: string | null
  disabled: boolean
  onEmailChange: (value: string) => void
  onSubmit: () => void
}

// Bước 1: Nhập email tài khoản để nhận mã xác thực OTP 6 chữ số
export function ForgotPasswordEmailStep({
  email,
  error,
  disabled,
  onEmailChange,
  onSubmit,
}: ForgotPasswordEmailStepProps) {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor="forgot-email" className="text-sm font-medium">
          Email đăng nhập
        </FieldLabel>
        <Input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          aria-invalid={Boolean(error)}
          placeholder="Vui lòng nhập email đã đăng ký"
          className={BUYER_FIELD_CLASS}
          disabled={disabled}
        />
        {error && <FieldError>{error}</FieldError>}
      </Field>

      <div className="space-y-4">
        <Button
          type="submit"
          disabled={disabled}
          className="h-12 w-full rounded-full bg-primary text-base font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          {disabled && <Spinner data-icon="inline-start" />}
          {disabled ? 'Đang gửi mã xác thực...' : 'Tiếp tục'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Đã nhớ mật khẩu?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline"
          >
            Quay lại đăng nhập
          </Link>
        </p>
      </div>
    </form>
  )
}
