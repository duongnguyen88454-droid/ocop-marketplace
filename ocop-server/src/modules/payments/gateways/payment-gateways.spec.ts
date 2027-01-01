import { createHmac } from 'node:crypto';
import { PaymentMethod } from '../../../common/enums/index.js';
import type { PaymentConfig } from '../../../config/payment.config.js';
import { VietQrGatewayProvider } from './vietqr-gateway.provider.js';
import { VnpaySandboxProvider } from './vnpay-sandbox.provider.js';

const testConfig: PaymentConfig = {
  paymentTtlMinutes: 15,
  confirmSlaHours: 24,
  shipAlertHours: 48,
  escrowHoldHours: 48,
  enableDemoTools: true,
  vietqr: {
    bankBin: '970415',
    accountNo: '113366668888',
    accountName: 'SAN TMDT OCOP B2B',
    webhookSecret: 'test-vietqr-secret',
  },
  vnpay: {
    tmnCode: 'OCOPTEST',
    hashSecret: 'test-vnpay-hash-secret',
    paymentUrl: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
    returnUrl: 'http://localhost:5173/checkout/vnpay-return',
  },
};

describe('Payment Gateways (VietQR & VNPay Sandbox)', () => {
  it('VietQrGatewayProvider: tạo URL QuickLink chuẩn và xác thực HMAC-SHA256 / secret', () => {
    const provider = new VietQrGatewayProvider(testConfig);
    expect(provider.method).toBe(PaymentMethod.VIETQR);

    const created = provider.createPayment({
      paymentId: 'pay-1',
      orderId: 'ord-1',
      orderCode: 'OCOP-20270101-AAA111',
      txnRef: 'OCOP-20270101-AAA111-VIETQR-1234',
      amount: 1_500_000,
      expiresAt: new Date('2027-01-01T07:15:00.000Z'),
    });

    expect(created.paymentUrl).toContain(
      'https://img.vietqr.io/image/970415-113366668888-compact2.png',
    );
    expect(created.paymentUrl).toContain('amount=1500000');
    expect(created.qrPayload).toMatchObject({
      bankBin: '970415',
      accountNo: '113366668888',
      transferContent: 'OCOP-20270101-AAA111-VIETQR-1234',
      amount: 1_500_000,
    });

    const signData = 'TXN-1|1500000|BANK-999|PAID';
    const validSig = createHmac('sha256', testConfig.vietqr.webhookSecret)
      .update(signData)
      .digest('hex');

    const okBySig = provider.verifyWebhook(
      {
        txnRef: 'TXN-1',
        amount: 1_500_000,
        gatewayTxnNo: 'BANK-999',
        status: 'PAID',
      },
      { 'x-vietqr-signature': validSig },
    );
    expect(okBySig.isValidSignature).toBe(true);
    expect(okBySig.outcome).toBe('PAID');

    const badSig = provider.verifyWebhook(
      {
        txnRef: 'TXN-1',
        amount: 1_500_000,
        gatewayTxnNo: 'BANK-999',
        status: 'PAID',
      },
      { 'x-vietqr-signature': '0000deadbeef' },
    );
    expect(badSig.isValidSignature).toBe(false);
  });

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
