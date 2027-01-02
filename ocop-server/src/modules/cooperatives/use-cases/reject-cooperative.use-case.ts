import { Injectable } from '@nestjs/common';
import type { RejectReasonDto } from '../../../common/dto/index.js';
import type { RejectCooperativeResponse } from '../interfaces/cooperative-admin.interface.js';
import { CooperativesCommandRepository } from '../repositories/cooperatives-command.repository.js';

/**
 * Use Case: Từ chối hồ sơ HTX (`POST /api/v1/admin/cooperatives/:coopId/reject`).
 * Cập nhật `approvalStatus = REJECTED` và lưu lý do từ chối trong Transaction có khóa chống xử lý trùng.
 */
@Injectable()
export class RejectCooperativeUseCase {
  constructor(
    private readonly cooperativesCommandRepository: CooperativesCommandRepository,
  ) {}

  execute(
    coopId: string,
    dto: RejectReasonDto,
  ): Promise<RejectCooperativeResponse> {
    return this.cooperativesCommandRepository.rejectWithLock(
      coopId,
      dto.reason,
    );
  }
}
