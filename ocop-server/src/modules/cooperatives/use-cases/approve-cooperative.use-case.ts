import { Injectable } from '@nestjs/common';
import type { ApproveCooperativeResponse } from '../interfaces/cooperative-admin.interface.js';
import { CooperativesCommandRepository } from '../repositories/cooperatives-command.repository.js';

/**
 * Use Case: Duyệt hồ sơ HTX (`POST /api/v1/admin/cooperatives/:coopId/approve`).
 * Gọi Transaction có khóa `pessimistic_write` trong Repository để chống duyệt trùng
 * và đồng thời kích hoạt tài khoản User chủ sở hữu sang ACTIVE.
 */
@Injectable()
export class ApproveCooperativeUseCase {
  constructor(
    private readonly cooperativesCommandRepository: CooperativesCommandRepository,
  ) {}

  execute(coopId: string): Promise<ApproveCooperativeResponse> {
    return this.cooperativesCommandRepository.approveWithLock(coopId);
  }
}
