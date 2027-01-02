import { createHash, createHmac, randomBytes, randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Sinh và băm thông tin khôi phục cho ba API /api/v1/auth. */
@Injectable()
export class PasswordResetService {
  constructor(private readonly config: ConfigService) {}

  // Sinh mã đồng đều, luôn đủ sáu chữ số.
  createOtp() {
    return randomInt(1_000_000).toString().padStart(6, '0');
  }

  // Ràng buộc mã với email bằng khóa riêng, không lưu OTP gốc.
  hashOtp(email: string, otp: string) {
    const key = this.config.getOrThrow<string>('PASSWORD_RESET_OTP_SECRET');
    if (key.length < 32)
      throw new Error('PASSWORD_RESET_OTP_SECRET cần ít nhất 32 ký tự');
    return createHmac('sha256', key)
      .update(email + ':' + otp)
      .digest('hex');
  }

  // Token ngẫu nhiên 256 bit chỉ được trả về khi đổi OTP thành công.
  createToken() {
    return randomBytes(32).toString('hex');
  }

  // Chỉ lưu và tra cứu theo SHA-256 của token.
  hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
