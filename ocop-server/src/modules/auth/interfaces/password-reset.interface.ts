export interface ForgotPasswordResponse {
  message: string;
  expiresIn: number;
  resendAfter: number;
}

export interface VerifyResetOtpResponse {
  resetToken: string;
  expiresIn: number;
}

export interface ResetPasswordResponse {
  message: string;
}
