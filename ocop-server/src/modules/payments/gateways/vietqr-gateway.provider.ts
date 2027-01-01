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

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function getHeaderValue(
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string,
): string | undefined {
  if (!headers) return undefined;
  const target = name.toLowerCase();
  for (const [key, val] of Object.entries(headers)) {
    if (key.toLowerCase() === target) {
      return Array.isArray(val) ? val[0] : val;
    }
  }
  return undefined;
}

/**
 * Kênh thanh toán chính B2B: VietQR động.
 * - `createPayment`: sinh ảnh QR chuẩn VietQR QuickLink kèm `transferContent = txnRef` và `amount` cố định.
 * - `verifyWebhook`: xác thực chữ ký HMAC-SHA256 ở header `x-vietqr-signature`
 *   (hoặc secret header `x-vietqr-secret`) bằng `timingSafeEqual`.
 */
@Injectable()
export class VietQrGatewayProvider implements IPaymentGatewayProvider {
  readonly method = PaymentMethod.VIETQR;

  constructor(
    @Inject(paymentConfig.KEY)
    private readonly config: PaymentConfig,
  ) {}

  createPayment(input: CreateGatewayPaymentInput): CreateGatewayPaymentResult {
    const { bankBin, accountNo, accountName } = this.config.vietqr;
    const transferContent = input.txnRef;
    const roundedAmount = Math.round(input.amount);

    const qrDataUrl =
      `https://img.vietqr.io/image/${encodeURIComponent(bankBin)}-${encodeURIComponent(accountNo)}-compact2.png` +
      `?amount=${roundedAmount}` +
      `&addInfo=${encodeURIComponent(transferContent)}` +
      `&accountName=${encodeURIComponent(accountName)}`;

    return {
      paymentUrl: qrDataUrl,
      qrPayload: {
        bankBin,
        accountNo,
        accountName,
        transferContent,
        amount: roundedAmount,
        orderCode: input.orderCode,
        qrDataUrl,
      },
    };
  }

  /**
   * Chuỗi ký chuẩn: `${txnRef}|${amount}|${gatewayTxnNo}|${status}` ký HMAC-SHA256 (hex lowercase) với `VIETQR_WEBHOOK_SECRET`.
   * Hỗ trợ thêm header `x-vietqr-secret` khớp trực tiếp secret để thuận tiện tích hợp đối tác/test nội bộ.
   */
  verifyWebhook(
    payload: Record<string, unknown>,
    headers?: Record<string, string | string[] | undefined>,
  ): VerifyWebhookResult {
    const txnRef =
      typeof payload.txnRef === 'string' ? payload.txnRef.trim() : '';
    const amount = Math.round(Number(payload.amount ?? 0));
    const gatewayTxnNo =
      typeof payload.gatewayTxnNo === 'string'
        ? payload.gatewayTxnNo.trim()
        : '';
    const rawStatus =
      typeof payload.status === 'string'
        ? payload.status.trim().toUpperCase()
        : '';
    const outcome: 'PAID' | 'FAILED' = rawStatus === 'PAID' ? 'PAID' : 'FAILED';

    const secret = this.config.vietqr.webhookSecret;
    const signatureHeader = getHeaderValue(headers, 'x-vietqr-signature')?.trim();
    const secretHeader = getHeaderValue(headers, 'x-vietqr-secret')?.trim();

    let isValidSignature = false;
    if (signatureHeader) {
      const signData = `${txnRef}|${amount}|${gatewayTxnNo}|${rawStatus}`;
      const expectedHex = createHmac('sha256', secret)
        .update(signData)
        .digest('hex');
      isValidSignature = safeStringEqual(
        signatureHeader.toLowerCase(),
        expectedHex,
      );
    } else if (secretHeader) {
      isValidSignature = safeStringEqual(secretHeader, secret);
    }

    return {
      isValidSignature,
      txnRef,
      amount,
      gatewayTxnNo,
      outcome,
      rawPayload: payload,
    };
  }

  queryStatus(): GatewayQueryStatusResult {
    // Trong phạm vi sandbox/đồ án chưa nối API sao kê ngân hàng thật -> trả PENDING an toàn (không tự ép PAID)
    return { resolvedStatus: 'PENDING' };
  }
}
