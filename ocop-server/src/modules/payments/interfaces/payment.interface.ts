import type {
  OrderPaymentStatus,
  PaymentAttemptStatus,
  PaymentMethod,
} from '../../../common/enums/index.js';

export interface CreateOrderPaymentResponse {
  paymentId: string;
  method: PaymentMethod;
  amount: number;
  paymentUrl: string;
  qrPayload: Record<string, unknown> | null;
  expiresAt: Date;
}

export interface OrderPaymentAttemptSummary {
  id: string;
  method: PaymentMethod;
  txnRef: string;
  status: PaymentAttemptStatus;
  amount: number;
  paymentUrl: string | null;
  qrPayload: Record<string, unknown> | null;
  expiresAt: Date;
  paidAt: Date | null;
  createdAt: Date;
}

export interface OrderPaymentStatusResponse {
  orderId: string;
  orderCode: string;
  paymentStatus: OrderPaymentStatus;
  paymentExpiresAt: Date | null;
  latestPayment: OrderPaymentAttemptSummary | null;
}

export interface VnpayIpnResponse {
  RspCode: string;
  Message: string;
}

export interface VietQrWebhookResponse {
  success: boolean;
  paymentId: string;
  orderId: string;
  status: PaymentAttemptStatus;
  alreadyProcessed: boolean;
  isOverpayment: boolean;
}

export type VerifiedPaymentOutcome =
  | {
      kind: 'NOT_FOUND';
    }
  | {
      kind: 'AMOUNT_MISMATCH';
      expectedAmount: number;
      receivedAmount: number;
    }
  | {
      kind: 'ALREADY_CONFIRMED';
      paymentId: string;
      orderId: string;
      status: PaymentAttemptStatus;
    }
  | {
      kind: 'PAID' | 'OVERPAYMENT';
      paymentId: string;
      orderId: string;
      status: PaymentAttemptStatus;
    };
