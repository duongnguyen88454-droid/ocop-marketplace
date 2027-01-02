import { Injectable } from '@nestjs/common';
import { PaymentCronService } from '../jobs/payment-cron.service.js';

export interface DemoCronRunSummary {
  reconciledPayments: number;
  expiredUnpaidOrders: number;
  expiredConfirmSubOrders: number;
  releasedEscrows: number;
}

/**
 * Use Case Demo (`ENABLE_PAYMENT_DEMO_TOOLS=true`):
 * Cho phép Admin chạy tay 4 Cronjob thanh toán/SLA/Escrow ngay khi trình diễn đồ án.
 */
@Injectable()
export class DemoRunCronUseCase {
  constructor(private readonly paymentCronService: PaymentCronService) {}

  async execute(): Promise<DemoCronRunSummary> {
    const reconciledPayments =
      await this.paymentCronService.reconcilePendingPayments();
    const expiredUnpaidOrders =
      await this.paymentCronService.expireUnpaidOrders();
    const expiredConfirmSubOrders =
      await this.paymentCronService.expireOverdueConfirmSubOrders();
    const releasedEscrows =
      await this.paymentCronService.releaseEscrowAfter48h();

    return {
      reconciledPayments,
      expiredUnpaidOrders,
      expiredConfirmSubOrders,
      releasedEscrows,
    };
  }
}
