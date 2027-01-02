import { Injectable } from '@nestjs/common';
import type { CancelPayoutBatchDto } from '../dto/cancel-payout-batch.dto.js';
import type { PayoutBatchResponse } from '../interfaces/payout-batch.interface.js';
import { PayoutBatchesCommandRepository } from '../repositories/payout-batches-command.repository.js';

/**
 * Use Case: Admin hủy lệnh Payout tuần & hoàn tiền về ví khả dụng HTX (`POST /api/v1/admin/payout-batches/:batchId/cancel`).
 */
@Injectable()
export class CancelPayoutBatchUseCase {
  constructor(
    private readonly payoutBatchesCommandRepository: PayoutBatchesCommandRepository,
  ) {}

  execute(
    adminId: string,
    batchId: string,
    dto: CancelPayoutBatchDto,
  ): Promise<PayoutBatchResponse> {
    return this.payoutBatchesCommandRepository.cancelPayoutBatchWithLock(
      adminId,
      batchId,
      dto,
    );
  }
}
