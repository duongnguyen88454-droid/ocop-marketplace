import { Injectable } from '@nestjs/common';
import type { HtxWalletSummaryResponse } from '../interfaces/wallet.interface.js';
import { PaymentsQueryRepository } from '../repositories/payments-query.repository.js';

/**
 * Use Case: HTX xem số dư ví tạm giữ & ví khả dụng (`GET /api/v1/htx/wallet`).
 */
@Injectable()
export class GetHtxWalletUseCase {
  constructor(
    private readonly paymentsQueryRepository: PaymentsQueryRepository,
  ) {}

  execute(coopId: string): Promise<HtxWalletSummaryResponse> {
    return this.paymentsQueryRepository.getHtxWalletSummary(coopId);
  }
}
