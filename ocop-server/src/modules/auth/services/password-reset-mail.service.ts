import { Injectable, Logger } from '@nestjs/common';
import { GmailService } from '../../../common/mail/gmail.service.js';
import { OTP_TTL } from '../password-reset.constants.js';

/** Gửi thư bảo mật cho /api/v1/auth/forgot-password và /api/v1/auth/reset-password độc lập với tiếp thị. */
@Injectable()
export class PasswordResetMailService {
  private readonly logger = new Logger(PasswordResetMailService.name);
  constructor(private readonly gmail: GmailService) { }

  // Không ghi OTP, địa chỉ hoặc nội dung phản hồi của Google vào log.
  private async send(email: string, subject: string, text: string) {
    try {
      await this.gmail.send({ to: email, subject, text });
    } catch {
      this.logger.error('Gửi thư khôi phục mật khẩu qua Gmail API thất bại.');
    }
  }

  // Chỉ đặt OTP trong nội dung thư.
  sendOtp(email: string, otp: string) {
    return this.send(
      email,
      'Mã xác thực đặt lại mật khẩu OCOP',
      `Mã xác thực của bạn là ${otp}. Mã có hiệu lực trong ${OTP_TTL / 60} phút.\n\nKhông chia sẻ mã này với bất kỳ ai. Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua thư này.`,
    );
  }

  // Thông báo sau khi giao dịch đổi mật khẩu đã hoàn tất.
  notifyChanged(email: string) {
    return this.send(
      email,
      'Mật khẩu OCOP đã được thay đổi',
      'Mật khẩu của bạn vừa được đặt lại. Các phiên đăng nhập cũ đã kết thúc. Nếu bạn không thực hiện thao tác này, hãy liên hệ ngay với bộ phận hỗ trợ.',
    );
  }
}
