type UserRole = 'BUYER' | 'HTX' | 'ADMIN'

type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'

interface User {
  id: string
  email: string
  fullName: string
  role: UserRole
  accountStatus: AccountStatus
}

interface TokenResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}

interface RegisterBuyerPayload {
  email: string
  password: string
  fullName: string
  phone: string
  businessName: string
  taxCode: string
  address: string
  destLat: number
  destLng: number
  marketingEmailOptIn?: boolean
}

interface RegisterHtxPayload {
  email: string
  password: string
  fullName: string
  phone: string
  cooperativeName: string
  provinceCode: string
  address: string
  destLat: number
  destLng: number
  businessLicenseUrl: string
}

interface LoginPayload {
  email: string
  password: string
}

interface ForgotPasswordPayload {
  email: string
}

interface ForgotPasswordResponse {
  message: string
  expiresIn: number
  resendAfter: number
}

interface VerifyResetOtpPayload {
  email: string
  otp: string
}

interface VerifyResetOtpResponse {
  resetToken: string
  expiresIn: number
}

interface ResetPasswordPayload {
  resetToken: string
  newPassword: string
}

interface ResetPasswordResponse {
  message: string
}

type ForgotPasswordStep = 'email' | 'otp' | 'reset'

interface BuyerFormValues {
  fullName: string
  email: string
  password: string
  phone: string
  taxCode: string
  businessName: string
  address: string
}

type BuyerFormErrors = Partial<Record<keyof BuyerFormValues, string>>

interface HtxFormValues {
  fullName: string
  email: string
  password: string
  phone: string
  cooperativeName: string
  provinceCode: string
  businessLicenseUrl: string
  address: string
}

type HtxFormErrors = Partial<Record<keyof HtxFormValues, string>>

interface LoginFormValues {
  email: string
  password: string
}

type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>

export type {
  AccountStatus,
  BuyerFormErrors,
  BuyerFormValues,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  ForgotPasswordStep,
  HtxFormErrors,
  HtxFormValues,
  LoginFormErrors,
  LoginFormValues,
  LoginPayload,
  RegisterBuyerPayload,
  RegisterHtxPayload,
  ResetPasswordPayload,
  ResetPasswordResponse,
  TokenResponse,
  User,
  UserRole,
  VerifyResetOtpPayload,
  VerifyResetOtpResponse,
}
