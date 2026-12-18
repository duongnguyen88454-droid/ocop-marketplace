import { Injectable } from '@nestjs/common';
import type { RejectReasonDto } from '../../../common/dto/index.js';
import type { RejectCooperativeResponse } from '../interfaces/cooperative-admin.interface.js';
import { CooperativesRepository } from '../repositories/cooperatives.repository.js';

/**
 * Use Case: Từ chối hồ sơ HTX (`POST /api/v1/admin/cooperatives/:coopId/reject`).
 * Cập nhật `approvalStatus = REJECTED` và lưu lý do từ chối trong Transaction có khóa chống xử lý trùng.
 */
@Injectable()
export class RejectCooperativeUseCase {
  constructor(
    private readonly cooperativesRepository: CooperativesRepository,
  ) {}

  execute(
    coopId: string,
    dto: RejectReasonDto,
  ): Promise<RejectCooperativeResponse> {
    return this.cooperativesRepository.rejectWithLock(coopId, dto.reason);
  }
}
