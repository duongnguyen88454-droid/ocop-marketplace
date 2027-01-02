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
  HtxFormErrors,
  HtxFormValues,
  LoginFormErrors,
  LoginFormValues,
  LoginPayload,
  RegisterBuyerPayload,
  RegisterHtxPayload,
  TokenResponse,
  User,
  UserRole,
}
