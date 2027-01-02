import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AccountStatus } from '../../../common/enums/index.js';
import {
  OTP_TTL,
  RESEND_DELAY,
  RESET_TOKEN_TTL,
} from '../password-reset.constants.js';

/** Ghi trạng thái khôi phục của /api/v1/auth trên users và thu hồi phiên trong auth_tokens. */
@Injectable()
export class PasswordResetCommandRepository {
  constructor(private readonly db: DataSource) {}

  // UPDATE có điều kiện để hai yêu cầu đồng thời không cùng cấp OTP trong thời gian chờ.
  async issueOtp(email: string, otpHash: string): Promise<boolean> {
    const rows = await this.db.query<{ id: string }[]>(
      `
      WITH issued AS (
        UPDATE users SET reset_otp_hash = $2,
          reset_otp_expires_at = clock_timestamp() + $3 * interval '1 second',
          reset_token_hash = NULL, reset_token_expires_at = NULL
        WHERE email = $1 AND account_status = $4
          AND (reset_otp_expires_at IS NULL OR
            reset_otp_expires_at <= clock_timestamp() + $5 * interval '1 second')
          AND (reset_token_expires_at IS NULL OR
            reset_token_expires_at <= clock_timestamp() + $6 * interval '1 second')
        RETURNING id
      ) SELECT id FROM issued`,
      [
        email,
        otpHash,
        OTP_TTL,
        AccountStatus.ACTIVE,
        OTP_TTL - RESEND_DELAY,
        RESET_TOKEN_TTL - RESEND_DELAY,
      ],
    );
    return rows.length === 1;
  }

  // Đổi OTP lấy token trong một lệnh để chỉ một lần xác thực có thể thành công.
  async exchangeOtp(
    email: string,
    otpHash: string,
    tokenHash: string,
  ): Promise<boolean> {
    const rows = await this.db.query<{ id: string }[]>(
      `
      WITH verified AS (
        UPDATE users SET reset_otp_hash = NULL, reset_otp_expires_at = NULL,
          reset_token_hash = $3, reset_token_expires_at = clock_timestamp() + $4 * interval '1 second'
        WHERE email = $1 AND reset_otp_hash = $2 AND account_status = $5
          AND reset_otp_expires_at > clock_timestamp()
        RETURNING id
      ) SELECT id FROM verified`,
      [email, otpHash, tokenHash, RESET_TOKEN_TTL, AccountStatus.ACTIVE],
    );
    return rows.length === 1;
  }

  // Transaction đảm bảo mật khẩu chỉ đổi khi thu hồi được toàn bộ phiên.
  complete(tokenHash: string, passwordHash: string): Promise<string | null> {
    return this.db.transaction(async (manager) => {
      // Bước 1: UPDATE khóa dòng và kiểm tra lại token để chặn sử dụng đồng thời.
      const [user] = await manager.query<{ id: string; email: string }[]>(
        `
        WITH changed AS (
          UPDATE users SET password_hash = $2, updated_at = clock_timestamp(),
            reset_otp_hash = NULL, reset_otp_expires_at = NULL,
            reset_token_hash = NULL, reset_token_expires_at = NULL
          WHERE reset_token_hash = $1 AND reset_token_expires_at > clock_timestamp()
            AND account_status = $3
          RETURNING id,email
        ) SELECT id,email FROM changed`,
        [tokenHash, passwordHash, AccountStatus.ACTIVE],
      );
      if (!user) return null;
      // Bước 2: Thu hồi cả access token và refresh token của mọi thiết bị.
      await manager.query(
        'UPDATE auth_tokens SET is_revoked = TRUE, updated_at = clock_timestamp() WHERE user_id = $1 AND NOT is_revoked',
        [user.id],
      );
      return user.email;
    });
  }
}
