import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListAdminPayoutBatchesQueryDto } from '../dto/list-payout-batches.query.dto.js';
import type { PayoutBatchResponse } from '../interfaces/payout-batch.interface.js';
import { PayoutBatchesQueryRepository } from '../repositories/payout-batches-query.repository.js';

/**
 * Use Case: Liệt kê bảng kê đối soát tuần SOA cho Admin hoặc HTX.
 */
@Injectable()
export class ListPayoutBatchesUseCase {
  constructor(
    private readonly payoutBatchesQueryRepository: PayoutBatchesQueryRepository,
  ) {}

  async execute(
    query: ListAdminPayoutBatchesQueryDto,
    scopedCoopId?: string,
  ): Promise<PaginatedResult<PayoutBatchResponse>> {
    const page = query.page ?? 1;
    const { items, total } =
      await this.payoutBatchesQueryRepository.listPayoutBatches(
        query,
        scopedCoopId,
      );

    return { items, page, total };
  }
}
