import { Injectable } from '@nestjs/common';
import type { GeneratePayoutBatchesDto } from '../dto/generate-payout-batches.dto.js';
import type { GeneratePayoutBatchesResponse } from '../interfaces/payout-batch.interface.js';
import { PayoutBatchesCommandRepository } from '../repositories/payout-batches-command.repository.js';

/**
 * Use Case: Admin chốt kỳ đối soát & tạo lệnh chi trả gộp hàng tuần (SOA) cho các HTX (`POST /api/v1/admin/payout-batches/generate`).
 */
@Injectable()
export class GeneratePayoutBatchesUseCase {
  constructor(
    private readonly payoutBatchesCommandRepository: PayoutBatchesCommandRepository,
  ) {}

  execute(
    adminId: string,
    dto: GeneratePayoutBatchesDto,
  ): Promise<GeneratePayoutBatchesResponse> {
    return this.payoutBatchesCommandRepository.generateWeeklyPayoutBatchesWithLock(
      adminId,
      dto,
    );
  }
}
