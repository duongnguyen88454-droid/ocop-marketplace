import { Injectable } from '@nestjs/common';
import type { ForgotPasswordDto } from '../dto/forgot-password.dto.js';
import type { ForgotPasswordResponse } from '../interfaces/password-reset.interface.js';
import { OTP_TTL, RESEND_DELAY } from '../password-reset.constants.js';
import { PasswordResetCommandRepository } from '../repositories/password-reset-command.repository.js';
import { PasswordResetService } from '../services/password-reset.service.js';
import { PasswordResetMailService } from '../services/password-reset-mail.service.js';

/** POST /api/v1/auth/forgot-password cấp mã cho tài khoản đang hoạt động. */
@Injectable()
export class ForgotPasswordUseCase {
  constructor(
    private readonly repo: PasswordResetCommandRepository,
    private readonly reset: PasswordResetService,
    private readonly mail: PasswordResetMailService,
  ) {}
  async execute(dto: ForgotPasswordDto): Promise<ForgotPasswordResponse> {
    // Bước 1: Giữ nguyên hoa thường để đối chiếu đúng email lưu trên tài khoản.
    const email = dto.email.trim();
    const otp = this.reset.createOtp();
    const issued = await this.repo.issueOtp(
      email,
      this.reset.hashOtp(email, otp),
    );
    // Bước 2: Không chờ Gmail API để tránh tiết lộ tài khoản qua thời gian gửi thư.
    if (issued) void this.mail.sendOtp(email, otp);
    return {
      message:
        'Nếu tài khoản đủ điều kiện, mã xác thực sẽ được gửi đến email của bạn.',
      expiresIn: OTP_TTL,
      resendAfter: RESEND_DELAY,
    };
  }
}
