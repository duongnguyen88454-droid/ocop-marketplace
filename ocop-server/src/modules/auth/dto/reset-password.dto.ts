import { IsString, Matches, MinLength } from 'class-validator';

/** Dữ liệu đổi mật khẩu tại POST /api/v1/auth/reset-password. */
export class ResetPasswordDto {
  @Matches(/^[a-f0-9]{64}$/)
  resetToken: string;

  @IsString()
  @MinLength(8)
  newPassword: string;
}
