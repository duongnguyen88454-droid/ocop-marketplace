import { Injectable } from '@nestjs/common';
import type { ResubmitCooperativeDto } from '../dto/resubmit-cooperative.dto.js';
import type { CoopApplicationDetail } from '../interfaces/cooperative-admin.interface.js';
import { toCoopApplicationDetail } from '../mappers/cooperative.mapper.js';
import { CooperativesCommandRepository } from '../repositories/cooperatives-command.repository.js';

/**
 * Use Case: HTX chỉnh sửa dữ liệu và nộp lại hồ sơ sau khi bị từ chối (`PUT /api/v1/htx/application/resubmit`).
 * Chỉ cho phép khi `approvalStatus === REJECTED`; sau khi lưu sẽ chuyển lại về `PENDING` và xóa `rejectReason`.
 */
@Injectable()
export class ResubmitCooperativeUseCase {
  constructor(
    private readonly cooperativesCommandRepository: CooperativesCommandRepository,
  ) {}

  async execute(
    userId: string,
    dto: ResubmitCooperativeDto,
  ): Promise<CoopApplicationDetail> {
    const updated = await this.cooperativesCommandRepository.resubmitWithLock(
      userId,
      dto,
    );

    return toCoopApplicationDetail(updated);
  }
}

