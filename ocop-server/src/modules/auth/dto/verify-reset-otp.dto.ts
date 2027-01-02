import { Matches } from 'class-validator';
import { ForgotPasswordDto } from './forgot-password.dto.js';

/** Giữ cả số 0 đầu mã tại POST /api/v1/auth/verify-reset-otp. */
export class VerifyResetOtpDto extends ForgotPasswordDto {
  @Matches(/^[0-9]{6}$/)
  otp: string;
}
