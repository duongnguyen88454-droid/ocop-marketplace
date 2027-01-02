import { Injectable } from '@nestjs/common';
import type { MarkPayoutBatchPaidDto } from '../dto/mark-payout-batch-paid.dto.js';
import type { PayoutBatchResponse } from '../interfaces/payout-batch.interface.js';
import { PayoutBatchesCommandRepository } from '../repositories/payout-batches-command.repository.js';

/**
 * Use Case: Admin xác nhận đã chuyển khoản lệnh Payout tuần (`POST /api/v1/admin/payout-batches/:batchId/mark-paid`).
 */
@Injectable()
export class MarkPayoutBatchPaidUseCase {
  constructor(
    private readonly payoutBatchesCommandRepository: PayoutBatchesCommandRepository,
  ) {}

  execute(
    adminId: string,
    batchId: string,
    dto: MarkPayoutBatchPaidDto,
  ): Promise<PayoutBatchResponse> {
    return this.payoutBatchesCommandRepository.markPayoutBatchPaidWithLock(
      adminId,
      batchId,
      dto,
    );
  }
}
