import { Injectable } from '@nestjs/common';
import type { OpenDisputeDto } from '../dto/open-dispute.dto.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { DisputesCommandRepository } from '../repositories/disputes-command.repository.js';

/**
 * Use Case: Buyer mở khiếu nại ODR trên 1 đơn con đã giao (`POST /api/v1/sub-orders/:subOrderId/disputes`).
 */
@Injectable()
export class OpenDisputeUseCase {
  constructor(
    private readonly disputesCommandRepository: DisputesCommandRepository,
  ) {}

  execute(
    buyerId: string,
    subOrderId: string,
    dto: OpenDisputeDto,
  ): Promise<DisputeResponse> {
    return this.disputesCommandRepository.openDisputeWithLock(
      buyerId,
      subOrderId,
      dto,
    );
  }
}
