import { registerAs } from '@nestjs/config';

export type MailProviderMode = 'smtp' | 'console';

export interface MailConfig {
  provider: MailProviderMode;
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
  };
  fromName: string;
  fromEmail: string;
}

// Chuyển đổi chuỗi số nguyên dương từ biến môi trường, trả fallback nếu không hợp lệ
function parsePositiveInt(
  rawValue: string | undefined,
  fallback: number,
): number {
  const parsed = Number(rawValue);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Cấu hình gửi email chiến dịch qua SMTP (Nodemailer) hoặc chế độ Console fallback khi dev cục bộ.
 * Tự động chọn `smtp` khi có đủ `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (trừ khi ép `MAIL_PROVIDER=console`).
 */
export default registerAs('mail', (): MailConfig => {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = parsePositiveInt(process.env.SMTP_PORT, 587);
  const secure =
    process.env.SMTP_SECURE === 'true' ||
    (process.env.SMTP_SECURE === undefined && port === 465);
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  const explicitProvider = process.env.MAIL_PROVIDER?.trim().toLowerCase();

  const hasSmtpCredentials = Boolean(host && user && pass);
  const provider: MailProviderMode =
    explicitProvider === 'console'
      ? 'console'
      : explicitProvider === 'smtp' || hasSmtpCredentials
        ? 'smtp'
        : 'console';

  return {
    provider,
    smtp: { host, port, secure, user, pass },
    fromName: process.env.MAIL_FROM_NAME?.trim() || 'Sàn OCOP Việt Nam',
    fromEmail:
      process.env.MAIL_FROM_EMAIL?.trim() || user || 'no-reply@ocop.local',
  };
});

