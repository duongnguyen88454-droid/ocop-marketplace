import nodemailer from 'nodemailer';
import type { MailConfig } from '../../config/mail.config.js';

// Dùng chung cấu hình kết nối SMTP cho thư nghiệp vụ và chiến dịch.
export function createSmtpTransport({ smtp }: MailConfig) {
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
  });
}
