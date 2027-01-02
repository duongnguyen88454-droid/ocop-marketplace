import { createHmac } from 'node:crypto';
import { PaymentMethod } from '../../../common/enums/index.js';
import type { PaymentConfig } from '../../../config/payment.config.js';
import { VnpaySandboxProvider } from './vnpay-sandbox.provider.js';

const testConfig: PaymentConfig = {
  paymentTtlMinutes: 15,
  confirmSlaHours: 24,
  shipAlertHours: 48,
  escrowHoldHours: 48,
  enableDemoTools: true,
  vnpay: {
    tmnCode: 'OCOPTEST',
    hashSecret: 'test-vnpay-hash-secret',
    paymentUrl: 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
    returnUrl: 'http://localhost:5173/checkout/vnpay-return',
  },
};

describe('Payment Gateways (VNPay Sandbox)', () => {
  it('VnpaySandboxProvider: ký HMAC-SHA512 lúc tạo URL và verify đúng IPN callback (từ chối khi giả mạo số tiền)', () => {
    const provider = new VnpaySandboxProvider(testConfig);
    expect(provider.method).toBe(PaymentMethod.VNPAY);

    const created = provider.createPayment({
      paymentId: 'pay-2',
      orderId: 'ord-1',
      orderCode: 'OCOP-20270101-AAA111',
      txnRef: 'TXN-VNP-1',
      amount: 2_000_000,
      expiresAt: new Date(Date.now() + 15 * 60_000),
      clientIp: '127.0.0.1',
    });

    const parsedUrl = new URL(created.paymentUrl);
    expect(parsedUrl.searchParams.get('vnp_Amount')).toBe('200000000');
    expect(parsedUrl.searchParams.get('vnp_TxnRef')).toBe('TXN-VNP-1');
    expect(parsedUrl.searchParams.get('vnp_SecureHash')).toBeTruthy();

    // Giả lập callback hợp lệ từ VNPay Sandbox dựa trên các param đã ký
    const callbackParams: Record<string, string> = {};
    for (const [k, v] of parsedUrl.searchParams.entries()) {
      if (k !== 'vnp_SecureHash') {
        callbackParams[k] = v;
      }
    }
    callbackParams.vnp_ResponseCode = '00';
    callbackParams.vnp_TransactionStatus = '00';
    callbackParams.vnp_TransactionNo = '14455667';

    const signData = Object.keys(callbackParams)
      .sort()
      .map(
        (k) =>
          `${encodeURIComponent(k).replace(/%20/g, '+')}=${encodeURIComponent(callbackParams[k]).replace(/%20/g, '+')}`,
      )
      .join('&');
    callbackParams.vnp_SecureHash = createHmac(
      'sha512',
      testConfig.vnpay.hashSecret,
    )
      .update(signData, 'utf8')
      .digest('hex');

    const verifiedOk = provider.verifyWebhook(callbackParams);
    expect(verifiedOk.isValidSignature).toBe(true);
    expect(verifiedOk.amount).toBe(2_000_000);
    expect(verifiedOk.outcome).toBe('PAID');
    expect(verifiedOk.gatewayTxnNo).toBe('14455667');

    // Sửa số tiền sau khi đã ký -> sai chữ ký
    const tampered = provider.verifyWebhook({
      ...callbackParams,
      vnp_Amount: '10000',
    });
    expect(tampered.isValidSignature).toBe(false);
  });
});
