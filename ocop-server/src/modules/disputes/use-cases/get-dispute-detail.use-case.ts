import type { DisputeDetailResponse } from '../interfaces/dispute.interface.js';
import { Injectable } from '@nestjs/common';
import type { User } from '../../users/entities/user.entity.js';
import { DisputesQueryRepository } from '../repositories/disputes-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 khiếu nại ODR theo vai trò (`GET /api/v1/disputes/:disputeId`).
 */
@Injectable()
export class GetDisputeDetailUseCase {
  constructor(
    private readonly disputesQueryRepository: DisputesQueryRepository,
  ) {}

  execute(
    user: Pick<User, 'id' | 'role'>,
    disputeId: string,
  ): Promise<DisputeDetailResponse> {
    return this.disputesQueryRepository.getDisputeDetailByUser(user, disputeId);
  }
}
