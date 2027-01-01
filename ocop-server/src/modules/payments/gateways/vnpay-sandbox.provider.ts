import { createHmac, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { PaymentMethod } from '../../../common/enums/index.js';
import paymentConfig, {
  type PaymentConfig,
} from '../../../config/payment.config.js';
import type {
  CreateGatewayPaymentInput,
  CreateGatewayPaymentResult,
  GatewayQueryStatusResult,
  IPaymentGatewayProvider,
  VerifyWebhookResult,
} from './payment-gateway.interface.js';

/**
 * Định dạng thời gian VN (`UTC+7`) sang `YYYYMMDDHHmmss` theo yêu cầu chuẩn của VNPay.
 */
function formatVnpayDateTimeVn(date: Date): string {
  const vnTime = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    String(vnTime.getUTCFullYear()) +
    pad(vnTime.getUTCMonth() + 1) +
    pad(vnTime.getUTCDate()) +
    pad(vnTime.getUTCHours()) +
    pad(vnTime.getUTCMinutes()) +
    pad(vnTime.getUTCSeconds())
  );
}

/**
 * Mã hóa theo chuẩn VNPay (`application/x-www-form-urlencoded`, thay `%20` thành `+`).
 */
function encodeVnpayParam(value: string): string {
  return encodeURIComponent(value).replace(/%20/g, '+');
}

function buildSortedSignData(params: Record<string, string>): string {
  return Object.keys(params)
    .sort()
    .map((key) => `${encodeVnpayParam(key)}=${encodeVnpayParam(params[key])}`)
    .join('&');
}

function safeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a.toLowerCase(), 'utf8');
  const bufB = Buffer.from(b.toLowerCase(), 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Kênh thanh toán phụ: VNPay Sandbox (ký HMAC-SHA512 chuẩn vnpay v2.1.0).
 */
@Injectable()
export class VnpaySandboxProvider implements IPaymentGatewayProvider {
  readonly method = PaymentMethod.VNPAY;

  constructor(
    @Inject(paymentConfig.KEY)
    private readonly config: PaymentConfig,
  ) {}

  createPayment(input: CreateGatewayPaymentInput): CreateGatewayPaymentResult {
    const { tmnCode, hashSecret, paymentUrl, returnUrl } = this.config.vnpay;
    const now = new Date();
    const roundedAmount = Math.round(input.amount);

    const params: Record<string, string> = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: tmnCode,
      vnp_Locale: 'vn',
      vnp_CurrCode: 'VND',
      vnp_TxnRef: input.txnRef,
      vnp_OrderInfo: `Thanh toan don hang OCOP ${input.orderCode}`,
      vnp_OrderType: 'other',
      vnp_Amount: String(roundedAmount * 100),
      vnp_ReturnUrl: returnUrl,
      vnp_IpAddr: input.clientIp || '127.0.0.1',
      vnp_CreateDate: formatVnpayDateTimeVn(now),
      vnp_ExpireDate: formatVnpayDateTimeVn(input.expiresAt),
    };

    const signData = buildSortedSignData(params);
    const secureHash = createHmac('sha512', hashSecret)
      .update(signData, 'utf8')
      .digest('hex');

    const fullUrl = `${paymentUrl}?${signData}&vnp_SecureHash=${secureHash}`;

    return {
      paymentUrl: fullUrl,
      qrPayload: null,
    };
  }

  verifyWebhook(payload: Record<string, unknown>): VerifyWebhookResult {
    const sanitizedParams: Record<string, string> = {};
    let receivedHash = '';

    for (const [key, rawVal] of Object.entries(payload)) {
      const candidate = Array.isArray(rawVal) ? rawVal[0] : rawVal;
      const value =
        typeof candidate === 'string' ||
        typeof candidate === 'number' ||
        typeof candidate === 'boolean'
          ? String(candidate)
          : '';

      if (key === 'vnp_SecureHash') {
        receivedHash = value.trim();
        continue;
      }
      if (key === 'vnp_SecureHashType' || !key.startsWith('vnp_') || !value) {
        continue;
      }
      sanitizedParams[key] = value;
    }

    const signData = buildSortedSignData(sanitizedParams);
    const expectedHash = createHmac('sha512', this.config.vnpay.hashSecret)
      .update(signData, 'utf8')
      .digest('hex');

    const isValidSignature =
      receivedHash.length > 0 && safeHexEqual(receivedHash, expectedHash);

    const txnRef = sanitizedParams.vnp_TxnRef ?? '';
    const rawVnpAmount = Number(sanitizedParams.vnp_Amount ?? 0);
    const amount = Number.isFinite(rawVnpAmount)
      ? Math.round(rawVnpAmount / 100)
      : 0;
    const gatewayTxnNo = sanitizedParams.vnp_TransactionNo ?? '';
    const responseCode = sanitizedParams.vnp_ResponseCode ?? '';
    const txStatus = sanitizedParams.vnp_TransactionStatus;

    const isPaid =
      responseCode === '00' && (txStatus === undefined || txStatus === '00');

    return {
      isValidSignature,
      txnRef,
      amount,
      gatewayTxnNo,
      outcome: isPaid ? 'PAID' : 'FAILED',
      rawPayload: payload,
    };
  }

  queryStatus(): GatewayQueryStatusResult {
    // Trong phạm vi sandbox/đồ án chưa gọi HTTP QueryDR thật -> giữ PENDING an toàn
    return { resolvedStatus: 'PENDING' };
  }
}
