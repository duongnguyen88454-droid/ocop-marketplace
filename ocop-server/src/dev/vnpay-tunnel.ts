import { readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { Logger } from '@nestjs/common';
import type { PaymentConfig } from '../config/payment.config.js';

const logger = new Logger('VNPaySandbox');
const ipnPath = '/api/v1/payments/vnpay/ipn';

/** Mở IPN sau khi Nest đã lắng nghe. Lỗi ngrok không làm dừng API local. */
export async function startVnpayTunnel(server: Server, config: PaymentConfig) {
  const address = server.address();
  if (!address || typeof address === 'string') return;

  const { tmnCode, hashSecret, paymentUrl } = config.vnpay;
  const missing: string[] = [];
  if (!process.env.NGROK_AUTHTOKEN?.trim()) missing.push('NGROK_AUTHTOKEN');
  if (!tmnCode || tmnCode === 'OCOPTEST') missing.push('VNPAY_TMN_CODE');
  if (
    !hashSecret ||
    hashSecret === 'dev-vnpay-hash-secret' ||
    hashSecret === 'change-me-vnpay-hash-secret'
  ) {
    missing.push('VNPAY_HASH_SECRET');
  }
  if (missing.length) {
    logger.warn(
      `Chưa mở ngrok. Cần cấu hình ${missing.join(', ')} trong .env.`,
    );
    return;
  }

  try {
    if (new URL(paymentUrl).origin !== 'https://sandbox.vnpaytest.vn') {
      logger.warn('Chỉ mở ngrok cho VNPay Sandbox.');
      return;
    }

    // Dùng chung chính sách với CLI. Không mở cổng nếu thiếu bộ lọc IPN.
    const policy = await readFile(
      new URL('../../docs/ngrok-vnpay-ipn.yml', import.meta.url),
      'utf8',
    );
    if (!policy.trim()) throw new Error('Thiếu chính sách IPN');

    // SDK là devDependency, bản deploy không cần cài hoặc nạp native module.
    const { default: ngrok } = await import('@ngrok/ngrok');
    const listener = await ngrok.forward({
      addr: `http://127.0.0.1:${address.port}`,
      schemes: ['https'],
      authtoken_from_env: true,
      traffic_policy: policy,
    });
    const url = listener.url();
    if (!server.listening || !url?.startsWith('https://')) {
      await listener.close();
      logger.warn('Đã đóng ngrok vì thiếu kết nối HTTPS hoặc BE đã dừng.');
      return;
    }
    server.once('close', () => {
      void listener.close().catch(() => logger.warn('Không thể đóng ngrok.'));
    });
    logger.log(`VNPay IPN URL: ${new URL(ipnPath, url).href}`);
  } catch (error) {
    // Chỉ ghi mã lỗi để tránh đưa thông tin xác thực của SDK vào log.
    const code = String(error).match(/ERR_NGROK_\d+/)?.[0];
    logger.warn(
      `Không mở được ngrok${code ? ' (' + code + ')' : ''}. Kiểm tra token, mạng và chính sách IPN. BE vẫn chạy local.`,
    );
  }
}
