import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import { BUYER_FIELD_CLASS } from '../../utils/validateBuyerForm'
import { formatCountdownSeconds } from '../../utils/validateForgotPassword'

interface ForgotPasswordResetStepProps {
  newPassword: string
  confirmPassword: string
  expirySeconds: number
  errors: { newPassword?: string; confirmPassword?: string }
  disabled: boolean
  onNewPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onSubmit: () => void
}

// Bước 3: Đặt lại mật khẩu mới kèm đối chiếu điều kiện trực tiếp
export function ForgotPasswordResetStep({
  newPassword,
  confirmPassword,
  expirySeconds,
  errors,
  disabled,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
}: ForgotPasswordResetStepProps) {
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const hasMinLength = newPassword.length >= 8
  const isMatching = Boolean(confirmPassword) && confirmPassword === newPassword

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
      {expirySeconds > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          <span>Thời hạn phiên đặt lại mật khẩu</span>
          <strong className="font-semibold text-primary tabular-nums">
            {formatCountdownSeconds(expirySeconds)}
          </strong>
        </div>
      )}

      <Field data-invalid={Boolean(errors.newPassword)}>
        <FieldLabel htmlFor="new-password" className="text-sm font-medium">
          Mật khẩu mới
        </FieldLabel>
        <div className="relative">
          <Input
            id="new-password"
            name="newPassword"
            type={showNewPassword ? 'text' : 'password'}
            autoComplete="new-password"
            autoFocus
            value={newPassword}
            onChange={(e) => onNewPasswordChange(e.target.value)}
            aria-invalid={Boolean(errors.newPassword)}
            placeholder="Vui lòng nhập mật khẩu mới"
            className={`${BUYER_FIELD_CLASS} pr-11`}
            disabled={disabled}
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowNewPassword((prev) => !prev)}
            aria-label={showNewPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            {showNewPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {errors.newPassword && <FieldError>{errors.newPassword}</FieldError>}
      </Field>

      <Field data-invalid={Boolean(errors.confirmPassword)}>
        <FieldLabel
          htmlFor="confirm-new-password"
          className="text-sm font-medium"
        >
          Xác nhận mật khẩu mới
        </FieldLabel>
        <div className="relative">
          <Input
            id="confirm-new-password"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => onConfirmPasswordChange(e.target.value)}
            aria-invalid={Boolean(errors.confirmPassword)}
            placeholder="Vui lòng nhập lại mật khẩu mới"
            className={`${BUYER_FIELD_CLASS} pr-11`}
            disabled={disabled}
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            {showConfirmPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <FieldError>{errors.confirmPassword}</FieldError>
        )}
      </Field>

      <ul className="space-y-1 text-xs">
        <li
          className={cn(
            'transition-colors',
            hasMinLength
              ? 'font-medium text-primary'
              : 'text-muted-foreground',
          )}
        >
          • Tối thiểu 8 ký tự
        </li>
        <li
          className={cn(
            'transition-colors',
            isMatching ? 'font-medium text-primary' : 'text-muted-foreground',
          )}
        >
          • Mật khẩu xác nhận trùng khớp
        </li>
      </ul>

      <Button
        type="submit"
        disabled={disabled}
        className="h-12 w-full rounded-full bg-primary text-base font-semibold text-primary-foreground hover:bg-primary-hover"
      >
        {disabled && <Spinner data-icon="inline-start" />}
        {disabled ? 'Đang cập nhật mật khẩu...' : 'Cập nhật mật khẩu'}
      </Button>
    </form>
  )
}
