import { registerAs } from '@nestjs/config';

export interface PaymentConfig {
  paymentTtlMinutes: number;
  confirmSlaHours: number;
  shipAlertHours: number;
  escrowHoldHours: number;
  enableDemoTools: boolean;
  vnpay: {
    tmnCode: string;
    hashSecret: string;
    paymentUrl: string;
    returnUrl: string;
  };
}

function parsePositiveInt(
  rawValue: string | undefined,
  fallback: number,
): number {
  const parsed = Number(rawValue);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Cấu hình tập trung cho Payment Pay-First (TTL 15 phút), SLA đơn hàng,
 * cổng VNPay Sandbox và cờ bật/tắt công cụ Demo.
 */
export default registerAs('payment', (): PaymentConfig => {
  return {
    paymentTtlMinutes: parsePositiveInt(process.env.PAYMENT_TTL_MINUTES, 15),
    confirmSlaHours: parsePositiveInt(process.env.HTX_CONFIRM_SLA_HOURS, 24),
    shipAlertHours: parsePositiveInt(process.env.HTX_SHIP_ALERT_HOURS, 48),
    escrowHoldHours: parsePositiveInt(process.env.ESCROW_HOLD_HOURS, 48),
    enableDemoTools: process.env.ENABLE_PAYMENT_DEMO_TOOLS === 'true',
    vnpay: {
      tmnCode: process.env.VNPAY_TMN_CODE?.trim() || 'OCOPTEST',
      hashSecret:
        process.env.VNPAY_HASH_SECRET?.trim() || 'dev-vnpay-hash-secret',
      paymentUrl:
        process.env.VNPAY_PAYMENT_URL?.trim() ||
        'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
      returnUrl:
        process.env.VNPAY_RETURN_URL?.trim() ||
        'http://localhost:5173/checkout/vnpay-return',
    },
  };
});
