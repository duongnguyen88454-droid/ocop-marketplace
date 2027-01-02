import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  Injectable,
} from '@nestjs/common';
import type { Request, Response } from 'express';

// Giới hạn lưu lượng theo IP trên mỗi tiến trình, độc lập với số lần nhập sai.
const REQUESTS_PER_MINUTE = 15;

/** Guard cho ba API khôi phục tại /api/v1/auth, trả 429 kèm Retry-After. */
@Injectable()
export class PasswordResetRateGuard implements CanActivate {
  private readonly counts = new Map<string, number>();
  private until = 0;

  canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const ip = http.getRequest<Request>().ip ?? 'unknown';
    const now = Date.now();
    if (now >= this.until) {
      this.counts.clear();
      this.until = now + 60_000;
    }
    const count = this.counts.get(ip) ?? 0;
    if (count >= REQUESTS_PER_MINUTE) {
      http
        .getResponse<Response>()
        .setHeader('Retry-After', Math.ceil((this.until - now) / 1000));
      throw new HttpException(
        {
          code: 'PASSWORD_RESET_RATE_LIMITED',
          message: 'Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau.',
        },
        429,
      );
    }
    this.counts.set(ip, count + 1);
    return true;
  }
}
