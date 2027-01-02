import { registerAs } from '@nestjs/config';
import { isEmail } from 'class-validator';

export default registerAs('mail', () => {
  const provider = process.env.MAIL_PROVIDER?.trim() || 'console';
  if (provider === 'console' && process.env.NODE_ENV !== 'production') {
    return { provider } as const;
  }
  if (provider !== 'gmail') {
    throw new Error('Cần cấu hình MAIL_PROVIDER=gmail để gửi thư.');
  }
  const required = (key: string) => {
    const value = process.env[key]?.trim();
    if (!value) throw new Error('Thiếu biến môi trường ' + key);
    return value;
  };
  const fromEmail = required('MAIL_FROM_EMAIL');
  if (!isEmail(fromEmail)) throw new Error('MAIL_FROM_EMAIL không hợp lệ');
  return {
    provider,
    fromEmail,
    fromName: process.env.MAIL_FROM_NAME?.trim() || 'Sàn OCOP Việt Nam',
    clientId: required('GOOGLE_CLIENT_ID'),
    clientSecret: required('GOOGLE_CLIENT_SECRET'),
    refreshToken: required('GOOGLE_REFRESH_TOKEN'),
  } as const;
});
