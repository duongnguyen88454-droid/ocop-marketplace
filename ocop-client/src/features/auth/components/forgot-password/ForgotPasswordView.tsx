import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { Card, CardContent } from '@/components/ui/card'

import { useForgotPasswordFlow } from '../../hooks/useForgotPasswordFlow'
import type { ForgotPasswordStep } from '../../types/auth.types'
import { ForgotPasswordEmailStep } from './ForgotPasswordEmailStep'
import { ForgotPasswordOtpStep } from './ForgotPasswordOtpStep'
import { ForgotPasswordResetStep } from './ForgotPasswordResetStep'
import { ForgotPasswordStepIndicator } from './ForgotPasswordStepIndicator'

const STEP_COPY: Record<
  ForgotPasswordStep,
  { title: string; description: string }
> = {
  email: {
    title: 'Quên mật khẩu',
    description:
      'Nhập địa chỉ email đã đăng ký để nhận mã xác thực 6 chữ số đặt lại mật khẩu.',
  },
  otp: {
    title: 'Nhập mã xác thực',
    description:
      'Kiểm tra hộp thư email và nhập đủ 6 chữ số để tiếp tục đặt lại mật khẩu.',
  },
  reset: {
    title: 'Đặt lại mật khẩu mới',
    description:
      'Thiết lập mật khẩu mới cho tài khoản của bạn. Toàn bộ phiên đăng nhập cũ sẽ được đăng xuất.',
  },
}

// Khung điều phối luồng Quên mật khẩu 3 bước theo mẫu shadcn otp-01 (/forgot-password)
export function ForgotPasswordView() {
  const reduce = Boolean(useReducedMotion())
  const {
    step,
    email,
    otp,
    newPassword,
    confirmPassword,
    infoMessage,
    resendSeconds,
    expirySeconds,
    isPending,
    emailError,
    otpError,
    passwordErrors,
    setEmail,
    setOtp,
    setNewPassword,
    setConfirmPassword,
    requestOtp,
    submitOtp,
    submitNewPassword,
    backToEmail,
  } = useForgotPasswordFlow()

  const copy = STEP_COPY[step]
  const transition = reduce
    ? { duration: 0 }
    : { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const }

  return (
    <Card className="w-full rounded-2xl shadow-sm">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <ForgotPasswordStepIndicator currentStep={step} />

        <header className="space-y-1.5">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground">
            {copy.title}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {copy.description}
          </p>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={transition}
          >
            {step === 'email' && (
              <ForgotPasswordEmailStep
                email={email}
                error={emailError}
                disabled={isPending}
                onEmailChange={setEmail}
                onSubmit={() => void requestOtp(false)}
              />
            )}

            {step === 'otp' && (
              <ForgotPasswordOtpStep
                email={email}
                otp={otp}
                infoMessage={infoMessage}
                error={otpError}
                resendSeconds={resendSeconds}
                expirySeconds={expirySeconds}
                disabled={isPending}
                onOtpChange={setOtp}
                onSubmit={() => void submitOtp()}
                onResend={() => void requestOtp(true)}
                onChangeEmail={backToEmail}
              />
            )}

            {step === 'reset' && (
              <ForgotPasswordResetStep
                newPassword={newPassword}
                confirmPassword={confirmPassword}
                expirySeconds={expirySeconds}
                errors={passwordErrors}
                disabled={isPending}
                onNewPasswordChange={setNewPassword}
                onConfirmPasswordChange={setConfirmPassword}
                onSubmit={() => void submitNewPassword()}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}
