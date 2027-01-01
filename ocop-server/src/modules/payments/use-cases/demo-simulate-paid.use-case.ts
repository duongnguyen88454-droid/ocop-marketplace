import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../common/enums/index.js';
import { Order } from '../../orders/entities/order.entity.js';
import type { User } from '../../users/entities/user.entity.js';
import { Payment } from '../entities/payment.entity.js';
import type { DemoSimulatePaidResponse } from '../interfaces/payout-batch.interface.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';

/**
 * Use Case Demo (bật khi `ENABLE_PAYMENT_DEMO_TOOLS=true`):
 * Giả lập cổng thanh toán xác nhận đã nhận tiền thành công cho 1 `txnRef` để demo luồng Pay-First -> SplitLedger.
 */
@Injectable()
export class DemoSimulatePaidUseCase {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    private readonly paymentsCommandRepository: PaymentsCommandRepository,
  ) {}

  async execute(
    user: Pick<User, 'id' | 'role'>,
    txnRef: string,
  ): Promise<DemoSimulatePaidResponse> {
    const payment = await this.paymentRepo.findOne({ where: { txnRef } });
    if (!payment) {
      throw new NotFoundException({
        code: 'PAYMENT_NOT_FOUND',
        message: `Không tìm thấy phiên thanh toán với txnRef ${txnRef}`,
      });
    }

    if (user.role === Role.BUYER) {
      const order = await this.orderRepo.findOne({
        select: { id: true, buyerId: true },
        where: { id: payment.orderId },
      });
      if (!order || order.buyerId !== user.id) {
        throw new ForbiddenException({
          code: 'ORDER_FORBIDDEN',
          message: 'Bạn không có quyền giả lập thanh toán cho đơn hàng của người khác',
        });
      }
    }

    const outcome =
      await this.paymentsCommandRepository.handleVerifiedPaymentSuccess({
        txnRef: payment.txnRef,
        verifiedAmount: payment.amount,
        gatewayTxnNo: `DEMO-${Date.now()}`,
        rawCallback: {
          demo: true,
          simulatedBy: user.id,
          simulatedAt: new Date().toISOString(),
        },
      });

    if (outcome.kind === 'NOT_FOUND') {
      throw new NotFoundException({
        code: 'PAYMENT_NOT_FOUND',
        message: `Không tìm thấy phiên thanh toán với txnRef ${txnRef}`,
      });
    }

    return {
      orderId: payment.orderId,
      txnRef: payment.txnRef,
      outcomeKind: outcome.kind,
      message:
        outcome.kind === 'OVERPAYMENT'
          ? 'Đã ghi nhận giao dịch Demo nhưng phát sinh OVERPAYMENT (trùng kênh hoặc quá hạn TTL 15 phút)'
          : outcome.kind === 'AMOUNT_MISMATCH'
            ? 'Số tiền giao dịch Demo không khớp với phiên thanh toán'
            : 'Đã giả lập thanh toán PAID thành công và chia sổ cái SplitLedger',
    };
  }
}
