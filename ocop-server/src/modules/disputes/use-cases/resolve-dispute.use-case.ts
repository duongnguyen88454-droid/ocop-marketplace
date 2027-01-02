import { Injectable } from '@nestjs/common';
import type { ResolveDisputeDto } from '../dto/resolve-dispute.dto.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { DisputesCommandRepository } from '../repositories/disputes-command.repository.js';

/**
 * Use Case: Admin phân xử khiếu nại ODR (`POST /api/v1/admin/disputes/:disputeId/resolve`).
 */
@Injectable()
export class ResolveDisputeUseCase {
  constructor(
    private readonly disputesCommandRepository: DisputesCommandRepository,
  ) {}

  execute(
    adminId: string,
    disputeId: string,
    dto: ResolveDisputeDto,
  ): Promise<DisputeResponse> {
    return this.disputesCommandRepository.resolveDisputeWithLock(
      adminId,
      disputeId,
      dto,
    );
  }
}
