import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
import mailConfig from '../../../config/mail.config.js';
import type {
  MailMessageInput,
  MailSendResult,
} from '../interfaces/email-campaign.interface.js';

/**
 * Service hạ tầng chịu trách nhiệm gửi email thực tế qua SMTP (Nodemailer)
 * hoặc ghi log mô phỏng ở chế độ `console` khi môi trường dev chưa cấu hình tài khoản SMTP.
 */
@Injectable()
export class CampaignMailService {
  private readonly logger = new Logger(CampaignMailService.name);
  private readonly transporter: Transporter | null;

  constructor(
    @Inject(mailConfig.KEY)
    private readonly config: ConfigType<typeof mailConfig>,
  ) {
    if (this.config.provider === 'smtp') {
      this.transporter = nodemailer.createTransport({
        host: this.config.smtp.host,
        port: this.config.smtp.port,
        secure: this.config.smtp.secure,
        auth: {
          user: this.config.smtp.user,
          pass: this.config.smtp.pass,
        },
      });
    } else {
      this.transporter = null;
      this.logger.log(
        'CampaignMailService đang chạy ở chế độ CONSOLE (chưa cấu hình SMTP_HOST/SMTP_USER/SMTP_PASS).',
      );
    }
  }

  // Gửi 1 email đơn lẻ và trả về messageId + tên provider đã xử lý
  async sendMail(input: MailMessageInput): Promise<MailSendResult> {
    if (!this.transporter) {
      const mockMessageId = `console-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      this.logger.log(
        `[CONSOLE MAIL] To: ${input.to} | Subject: "${input.subject}" | MessageId: ${mockMessageId}`,
      );
      return {
        provider: 'console',
        messageId: mockMessageId,
      };
    }

    const info = await this.transporter.sendMail({
      from: `"${this.config.fromName}" <${this.config.fromEmail}>`,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });

    return {
      provider: 'smtp',
      messageId: info.messageId || `smtp-${Date.now()}`,
    };
  }
}

