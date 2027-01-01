import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PaymentAttemptStatus, PaymentMethod } from '../../../common/enums/index.js';
import type { VietQrWebhookDto } from '../dto/vietqr-webhook.dto.js';
import { PaymentGatewayRegistry } from '../gateways/payment-gateway.registry.js';
import type { VietQrWebhookResponse } from '../interfaces/payment.interface.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';

/**
 * Use Case: Xử lý Webhook xác thực cho kênh chính VietQR động (`POST /api/v1/payments/vietqr/webhook`).
 */
@Injectable()
export class HandleVietQrWebhookUseCase {
  constructor(
    private readonly gatewayRegistry: PaymentGatewayRegistry,
    private readonly paymentsCommandRepository: PaymentsCommandRepository,
  ) {}

  async execute(
    dto: VietQrWebhookDto,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<VietQrWebhookResponse> {
    const provider = this.gatewayRegistry.getProvider(PaymentMethod.VIETQR);
    const verified = provider.verifyWebhook(
      dto as unknown as Record<string, unknown>,
      headers,
    );

    if (!verified.isValidSignature) {
      throw new UnauthorizedException({
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: 'Chữ ký hoặc secret webhook VietQR không hợp lệ',
      });
    }

    if (verified.outcome === 'FAILED') {
      const failedRes =
        await this.paymentsCommandRepository.markPaymentAttemptFailed(
          verified.txnRef,
          verified.gatewayTxnNo,
          verified.rawPayload,
        );
      if (failedRes.kind === 'NOT_FOUND') {
        throw new NotFoundException({
          code: 'PAYMENT_NOT_FOUND',
          message: 'Không tìm thấy phiên thanh toán tương ứng với txnRef',
        });
      }
      return {
        success: true,
        paymentId:
          failedRes.kind === 'ALREADY_CONFIRMED' ? failedRes.paymentId : '',
        orderId:
          failedRes.kind === 'ALREADY_CONFIRMED' ? failedRes.orderId : '',
        status:
          failedRes.kind === 'ALREADY_CONFIRMED'
            ? failedRes.status
            : PaymentAttemptStatus.FAILED,
        alreadyProcessed: false,
        isOverpayment: false,
      };
    }

    const result =
      await this.paymentsCommandRepository.handleVerifiedPaymentSuccess({
        txnRef: verified.txnRef,
        verifiedAmount: verified.amount,
        gatewayTxnNo: verified.gatewayTxnNo,
        rawCallback: verified.rawPayload,
      });

    if (result.kind === 'NOT_FOUND') {
      throw new NotFoundException({
        code: 'PAYMENT_NOT_FOUND',
        message: 'Không tìm thấy phiên thanh toán tương ứng với txnRef',
      });
    }

    if (result.kind === 'AMOUNT_MISMATCH') {
      throw new BadRequestException({
        code: 'PAYMENT_AMOUNT_MISMATCH',
        message: `Số tiền thanh toán không khớp (cần ${result.expectedAmount}, nhận ${result.receivedAmount})`,
      });
    }

    return {
      success: true,
      paymentId: result.paymentId,
      orderId: result.orderId,
      status: result.status,
      alreadyProcessed: result.kind === 'ALREADY_CONFIRMED',
      isOverpayment: result.status === PaymentAttemptStatus.OVERPAYMENT,
    };
  }
}
