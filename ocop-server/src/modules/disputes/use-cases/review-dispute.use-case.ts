import { Injectable } from '@nestjs/common';
import { DisputesCommandRepository } from '../repositories/disputes-command.repository.js';

/** Admin tiếp nhận độc quyền hồ sơ qua POST /api/v1/admin/disputes/:disputeId/review. */
@Injectable()
export class ReviewDisputeUseCase {
  constructor(private readonly commands: DisputesCommandRepository) {}
  execute(adminId: string, disputeId: string) {
    return this.commands.reviewDisputeWithLock(adminId, disputeId);
  }
}
