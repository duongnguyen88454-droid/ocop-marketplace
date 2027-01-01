import { Injectable } from '@nestjs/common';
import type { CompleteRefundDto } from '../dto/complete-refund.dto.js';
import type { RefundResponse } from '../interfaces/refund.interface.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';

/**
 * Use Case: Admin đánh dấu đã hoàn tiền thành công cho Buyer (`POST /api/v1/admin/refunds/:refundId/complete`).
 */
@Injectable()
export class CompleteRefundUseCase {
  constructor(
    private readonly paymentsCommandRepository: PaymentsCommandRepository,
  ) {}

  execute(
    adminId: string,
    refundId: string,
    dto: CompleteRefundDto,
  ): Promise<RefundResponse> {
    return this.paymentsCommandRepository.completeRefundWithLock(
      adminId,
      refundId,
      dto,
    );
  }
}
