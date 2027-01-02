import { Injectable } from '@nestjs/common';
import type { FastForwardEscrowDto } from '../dto/fast-forward-escrow.dto.js';
import type { DemoFastForwardEscrowResponse } from '../interfaces/payout-batch.interface.js';
import { PayoutBatchesCommandRepository } from '../repositories/payout-batches-command.repository.js';

/**
 * Use Case Demo (`ENABLE_PAYMENT_DEMO_TOOLS=true`):
 * Tua nhanh mốc `escrow_release_at` về quá khứ (tùy chọn giải ngân luôn) để trình diễn Escrow 48h không cần chờ thật.
 */
@Injectable()
export class DemoFastForwardEscrowUseCase {
  constructor(
    private readonly payoutBatchesCommandRepository: PayoutBatchesCommandRepository,
  ) {}

  execute(
    subOrderId: string,
    dto: FastForwardEscrowDto,
  ): Promise<DemoFastForwardEscrowResponse> {
    return this.payoutBatchesCommandRepository.fastForwardEscrowForDemo(
      subOrderId,
      dto.autoRelease === true,
    );
  }
}
