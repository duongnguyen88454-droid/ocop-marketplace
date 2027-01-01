import { Injectable } from '@nestjs/common';
import { PaymentMethod } from '../../../common/enums/index.js';
import { PaymentGatewayRegistry } from '../gateways/payment-gateway.registry.js';
import type { VnpayIpnResponse } from '../interfaces/payment.interface.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';

/**
 * Use Case: Xử lý Webhook IPN từ VNPay Sandbox (`GET /api/v1/payments/vnpay/ipn`).
 * Luôn xác thực chữ ký HMAC-SHA512 `vnp_SecureHash` và đối chiếu số tiền trước khi ghi sổ.
 */
@Injectable()
export class HandleVnpayIpnUseCase {
  constructor(
    private readonly gatewayRegistry: PaymentGatewayRegistry,
    private readonly paymentsCommandRepository: PaymentsCommandRepository,
  ) {}

  async execute(query: Record<string, unknown>): Promise<VnpayIpnResponse> {
    const provider = this.gatewayRegistry.getProvider(PaymentMethod.VNPAY);
    const verified = provider.verifyWebhook(query);

    if (!verified.isValidSignature) {
      return { RspCode: '97', Message: 'Invalid signature' };
    }

    if (verified.outcome === 'FAILED') {
      const failedRes =
        await this.paymentsCommandRepository.markPaymentAttemptFailed(
          verified.txnRef,
          verified.gatewayTxnNo,
          verified.rawPayload,
        );
      if (failedRes.kind === 'NOT_FOUND') {
        return { RspCode: '01', Message: 'Order not found' };
      }
      return { RspCode: '00', Message: 'Confirm Success' };
    }

    const result =
      await this.paymentsCommandRepository.handleVerifiedPaymentSuccess({
        txnRef: verified.txnRef,
        verifiedAmount: verified.amount,
        gatewayTxnNo: verified.gatewayTxnNo,
        rawCallback: verified.rawPayload,
      });

    switch (result.kind) {
      case 'NOT_FOUND':
        return { RspCode: '01', Message: 'Order not found' };
      case 'AMOUNT_MISMATCH':
        return { RspCode: '04', Message: 'Invalid amount' };
      case 'ALREADY_CONFIRMED':
        return { RspCode: '02', Message: 'Order already confirmed' };
      case 'PAID':
      case 'OVERPAYMENT':
        return { RspCode: '00', Message: 'Confirm Success' };
    }
  }
}
