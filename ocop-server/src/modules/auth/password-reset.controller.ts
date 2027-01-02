import {
  Body,
  Controller,
  Header,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { VerifyResetOtpDto } from './dto/verify-reset-otp.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { PasswordResetRateGuard } from './guards/password-reset-rate.guard.js';
import { ForgotPasswordUseCase } from './use-cases/forgot-password.use-case.js';
import { VerifyResetOtpUseCase } from './use-cases/verify-reset-otp.use-case.js';
import { ResetPasswordUseCase } from './use-cases/reset-password.use-case.js';

/**
 * Khôi phục mật khẩu qua email tại /api/v1/auth/forgot-password,
 * /api/v1/auth/verify-reset-otp và /api/v1/auth/reset-password.
 * Guard công khai: PasswordResetRateGuard giới hạn theo IP, không yêu cầu JWT.
 */
@Controller('auth')
@UseGuards(PasswordResetRateGuard)
export class PasswordResetController {
  constructor(
    private readonly forgot: ForgotPasswordUseCase,
    private readonly verify: VerifyResetOtpUseCase,
    private readonly reset: ResetPasswordUseCase,
  ) {}

  // POST /api/v1/auth/forgot-password (202 cho mọi email hợp lệ)
  @Post('forgot-password')
  @HttpCode(202)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.forgot.execute(dto);
  }

  // POST /api/v1/auth/verify-reset-otp (đổi OTP lấy token dùng một lần)
  @Post('verify-reset-otp')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  verifyResetOtp(@Body() dto: VerifyResetOtpDto) {
    return this.verify.execute(dto);
  }

  // POST /api/v1/auth/reset-password (đổi mật khẩu và thu hồi các phiên)
  @Post('reset-password')
  @HttpCode(200)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.reset.execute(dto);
  }
}
