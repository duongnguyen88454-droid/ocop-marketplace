import type { FormEvent } from 'react'
import { REGEXP_ONLY_DIGITS } from 'input-otp'

import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { Spinner } from '@/components/ui/spinner'

import { formatCountdownSeconds } from '../../utils/validateForgotPassword'

interface ForgotPasswordOtpStepProps {
  email: string
  otp: string
  infoMessage: string | null
  error: string | null
  resendSeconds: number
  expirySeconds: number
  disabled: boolean
  onOtpChange: (value: string) => void
  onSubmit: () => void
  onResend: () => void
  onChangeEmail: () => void
}

const SLOT_CLASS =
  'h-13 w-11 border-border/70 bg-muted/60 font-mono text-lg font-semibold tabular-nums sm:h-14 sm:w-13'

// Bước 2: Nhập mã OTP 6 chữ số theo mẫu shadcn otp-01 (hỗ trợ dán mã tự động)
export function ForgotPasswordOtpStep({
  email,
  otp,
  infoMessage,
  error,
  resendSeconds,
  expirySeconds,
  disabled,
  onOtpChange,
  onSubmit,
  onResend,
  onChangeEmail,
}: ForgotPasswordOtpStepProps) {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
      <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        <p className="text-foreground">
          {infoMessage ??
            'Mã xác thực 6 chữ số đã được gửi nếu email thuộc tài khoản hợp lệ.'}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span className="truncate font-semibold text-foreground">{email}</span>
          {expirySeconds > 0 && (
            <span className="shrink-0 tabular-nums">
              Còn hiệu lực{' '}
              <strong className="font-semibold text-primary">
                {formatCountdownSeconds(expirySeconds)}
              </strong>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <InputOTP
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={otp}
          onChange={onOtpChange}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          autoFocus
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} className={SLOT_CLASS} />
            <InputOTPSlot index={1} className={SLOT_CLASS} />
            <InputOTPSlot index={2} className={SLOT_CLASS} />
          </InputOTPGroup>
          <InputOTPSeparator className="px-1 text-muted-foreground" />
          <InputOTPGroup>
            <InputOTPSlot index={3} className={SLOT_CLASS} />
            <InputOTPSlot index={4} className={SLOT_CLASS} />
            <InputOTPSlot index={5} className={SLOT_CLASS} />
          </InputOTPGroup>
        </InputOTP>

        {error && <FieldError className="text-center">{error}</FieldError>}
      </div>

      <div className="space-y-4">
        <Button
          type="submit"
          disabled={disabled || otp.length < 6}
          className="h-12 w-full rounded-full bg-primary text-base font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          {disabled && <Spinner data-icon="inline-start" />}
          {disabled ? 'Đang xác thực...' : 'Xác nhận mã OTP'}
        </Button>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs">
          <button
            type="button"
            disabled={disabled || resendSeconds > 0}
            onClick={onResend}
            className="cursor-pointer font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
          >
            {resendSeconds > 0
              ? `Gửi lại mã sau ${resendSeconds}s`
              : 'Gửi lại mã xác thực'}
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={onChangeEmail}
            className="cursor-pointer text-muted-foreground hover:text-foreground hover:underline"
          >
            Thay đổi email
          </button>
        </div>
      </div>
    </form>
  )
}
