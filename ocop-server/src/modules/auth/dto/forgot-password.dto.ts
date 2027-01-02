import { IsEmail } from 'class-validator';

/** Email nhận OTP tại POST /api/v1/auth/forgot-password. */
export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}
