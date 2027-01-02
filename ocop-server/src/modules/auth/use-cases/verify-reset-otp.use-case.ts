import { BadRequestException, Injectable } from '@nestjs/common';
import type { VerifyResetOtpDto } from '../dto/verify-reset-otp.dto.js';
import type { VerifyResetOtpResponse } from '../interfaces/password-reset.interface.js';
import { RESET_TOKEN_TTL } from '../password-reset.constants.js';
import { PasswordResetCommandRepository } from '../repositories/password-reset-command.repository.js';
import { PasswordResetService } from '../services/password-reset.service.js';

/** POST /api/v1/auth/verify-reset-otp cấp quyền đổi mật khẩu một lần. */
@Injectable()
export class VerifyResetOtpUseCase {
  constructor(
    private readonly repo: PasswordResetCommandRepository,
    private readonly reset: PasswordResetService,
  ) {}
  async execute(dto: VerifyResetOtpDto): Promise<VerifyResetOtpResponse> {
    // Bước 1: Chuẩn bị token, chỉ lưu bản băm nếu OTP hợp lệ.
    const email = dto.email.trim();
    const resetToken = this.reset.createToken();
    const verified = await this.repo.exchangeOtp(
      email,
      this.reset.hashOtp(email, dto.otp),
      this.reset.hashToken(resetToken),
    );
    // Bước 2: Trả 400 chung khi mã sai hoặc hết hạn, không đếm số lần sai.
    if (!verified)
      throw new BadRequestException({
        code: 'RESET_OTP_INVALID_OR_EXPIRED',
        message: 'Mã OTP không hợp lệ hoặc đã hết hạn.',
      });
    return { resetToken, expiresIn: RESET_TOKEN_TTL };
  }
}
