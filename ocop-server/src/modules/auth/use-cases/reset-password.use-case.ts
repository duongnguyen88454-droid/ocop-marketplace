import { BadRequestException, Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import type { ResetPasswordDto } from '../dto/reset-password.dto.js';
import type { ResetPasswordResponse } from '../interfaces/password-reset.interface.js';
import { PasswordResetCommandRepository } from '../repositories/password-reset-command.repository.js';
import { PasswordResetService } from '../services/password-reset.service.js';
import { PasswordResetMailService } from '../services/password-reset-mail.service.js';

/** POST /api/v1/auth/reset-password thay mật khẩu và kết thúc mọi phiên cũ. */
@Injectable()
export class ResetPasswordUseCase {
  constructor(
    private readonly repo: PasswordResetCommandRepository,
    private readonly reset: PasswordResetService,
    private readonly mail: PasswordResetMailService,
  ) {}
  async execute(dto: ResetPasswordDto): Promise<ResetPasswordResponse> {
    // Bước 1: Băm mật khẩu như luồng đăng ký trước khi mở giao dịch.
    const hash = await bcrypt.hash(dto.newPassword, 10);
    const email = await this.repo.complete(
      this.reset.hashToken(dto.resetToken),
      hash,
    );
    // Bước 2: Trả 400 nếu token hết hạn, sai hoặc đã được dùng.
    if (!email)
      throw new BadRequestException({
        code: 'RESET_TOKEN_INVALID_OR_EXPIRED',
        message: 'Mã đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.',
      });
    // Bước 3: Lỗi Gmail API không làm thay đổi kết quả giao dịch.
    void this.mail.notifyChanged(email);
    return { message: 'Đặt lại mật khẩu thành công.' };
  }
}
