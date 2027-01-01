import { Injectable } from '@nestjs/common';
import type { PayoutBatchDetailResponse } from '../interfaces/payout-batch.interface.js';
import { PayoutBatchesQueryRepository } from '../repositories/payout-batches-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 bảng kê đối soát tuần SOA (Admin hoặc chủ HTX).
 */
@Injectable()
export class GetPayoutBatchDetailUseCase {
  constructor(
    private readonly payoutBatchesQueryRepository: PayoutBatchesQueryRepository,
  ) {}

  execute(
    batchId: string,
    scopedCoopId?: string,
  ): Promise<PayoutBatchDetailResponse> {
    return this.payoutBatchesQueryRepository.getPayoutBatchDetail(
      batchId,
      scopedCoopId,
    );
  }
}
