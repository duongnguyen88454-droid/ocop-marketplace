import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import nodemailer from 'nodemailer';
import { randomUUID } from 'node:crypto';
import mailConfig from '../../config/mail.config.js';

@Injectable()
export class GmailService {
  private readonly logger = new Logger(GmailService.name);
  // Nodemailer chỉ tạo thư MIME trong bộ nhớ, không mở kết nối SMTP.
  private readonly composer = nodemailer.createTransport({
    streamTransport: true,
    buffer: true,
    newline: 'windows',
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  private token?: { value: string; expiresAt: number };
  private refreshing?: Promise<string>;

  constructor(
    @Inject(mailConfig.KEY)
    private readonly config: ConfigType<typeof mailConfig>,
  ) {}

  // Dùng chung một lần đổi token khi nhiều thư trong chiến dịch gửi đồng thời.
  private accessToken(): Promise<string> {
    if (this.token && this.token.expiresAt > Date.now()) {
      return Promise.resolve(this.token.value);
    }
    this.refreshing ??= this.refresh().finally(() => {
      this.refreshing = undefined;
    });
    return this.refreshing;
  }

  private async refresh() {
    const config = this.config;
    if (config.provider !== 'gmail') throw new Error('Gmail chưa bật');
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        refresh_token: config.refreshToken,
        grant_type: 'refresh_token',
      }),
    });
    const data = (await response.json().catch(() => null)) as {
      access_token?: string;
      expires_in?: number;
      error?: string;
    } | null;
    if (!response.ok || !data?.access_token || !data.expires_in) {
      if (
        data?.error === 'unauthorized_client' ||
        data?.error === 'invalid_client'
      ) {
        throw new Error('Lỗi OAuth Gmail: ' + data.error);
      }
      throw new Error(
        data?.error === 'invalid_grant'
          ? 'Gmail yêu cầu cấp quyền lại (invalid_grant)'
          : 'Lỗi xác thực Gmail HTTP ' + response.status,
      );
    }
    this.token = {
      value: data.access_token,
      expiresAt: Date.now() + (data.expires_in - 60) * 1000,
    };
    return this.token.value;
  }

  async send(input: {
    to: string;
    subject: string;
    text: string;
    html?: string;
  }) {
    const config = this.config;
    if (config.provider === 'console') {
      this.logger.warn('Mô phỏng gửi thư, không gửi đến người nhận.');
      return {
        provider: config.provider,
        messageId: 'console-' + randomUUID(),
      };
    }
    const { message } = await this.composer.sendMail({
      from: { name: config.fromName, address: config.fromEmail },
      to: { name: '', address: input.to },
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
    if (!Buffer.isBuffer(message)) throw new Error('Không tạo được thư MIME');
    const body = JSON.stringify({ raw: message.toString('base64url') });
    // Chỉ thử lại khi Google từ chối token để tránh gửi trùng khi mất phản hồi.
    for (let attempt = 0; ; attempt++) {
      const token = await this.accessToken();
      const response = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          redirect: 'error',
          headers: {
            Authorization: 'Bearer ' + token,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(20000),
          body,
        },
      );
      if (response.status === 401 && attempt === 0) {
        await response.body?.cancel();
        if (this.token?.value === token) this.token = undefined;
        continue;
      }
      if (!response.ok)
        throw new Error('Lỗi gửi Gmail HTTP ' + response.status);
      const result = (await response.json()) as { id?: string };
      if (!result.id) throw new Error('Gmail không trả về mã thư');
      return { provider: config.provider, messageId: result.id };
    }
  }
}
