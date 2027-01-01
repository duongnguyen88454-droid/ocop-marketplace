import type { PaymentMethod } from '../../../common/enums/index.js';
import type { Payment } from '../entities/payment.entity.js';

export const PAYMENT_GATEWAY_PROVIDERS = Symbol('PAYMENT_GATEWAY_PROVIDERS');

export interface CreateGatewayPaymentInput {
  paymentId: string;
  orderId: string;
  orderCode: string;
  txnRef: string;
  amount: number;
  expiresAt: Date;
  clientIp?: string;
}

export interface CreateGatewayPaymentResult {
  paymentUrl: string;
  qrPayload: Record<string, unknown> | null;
}

export interface VerifyWebhookResult {
  isValidSignature: boolean;
  txnRef: string;
  amount: number;
  gatewayTxnNo: string;
  outcome: 'PAID' | 'FAILED';
  rawPayload: Record<string, unknown>;
}

export interface GatewayQueryStatusResult {
  resolvedStatus: 'PENDING' | 'PAID' | 'FAILED';
  gatewayTxnNo?: string;
  amount?: number;
  rawPayload?: Record<string, unknown>;
}

/**
 * Interface chuẩn Provider Pattern cho các cổng thanh toán (VietQR động, VNPay Sandbox).
 * Thiết kế đồng bộ với mẫu `IDistanceProvider` ở module `shipping/`.
 */
export interface IPaymentGatewayProvider {
  readonly method: PaymentMethod;
  createPayment(
    input: CreateGatewayPaymentInput,
  ): Promise<CreateGatewayPaymentResult> | CreateGatewayPaymentResult;
  verifyWebhook(
    payload: Record<string, unknown>,
    headers?: Record<string, string | string[] | undefined>,
  ): VerifyWebhookResult;
  queryStatus(
    txnRef: string,
    payment?: Payment,
  ): Promise<GatewayQueryStatusResult> | GatewayQueryStatusResult;
}
