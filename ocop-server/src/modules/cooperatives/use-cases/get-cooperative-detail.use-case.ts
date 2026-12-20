import { Injectable, NotFoundException } from '@nestjs/common';
import type { CoopApplicationDetail } from '../interfaces/cooperative-admin.interface.js';
import { toCoopApplicationDetail } from '../mappers/cooperative.mapper.js';
import { CooperativesQueryRepository } from '../repositories/cooperatives-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 hồ sơ HTX (`GET /api/v1/admin/cooperatives/:coopId`).
 * Nếu không tìm thấy hồ sơ trong DB thì ném 404 Not Found.
 */
@Injectable()
export class GetCooperativeDetailUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
  ) {}

  async execute(coopId: string): Promise<CoopApplicationDetail> {
    const cooperative =
      await this.cooperativesQueryRepository.findDetailById(coopId);

    if (!cooperative) {
      throw new NotFoundException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ HTX',
      });
    }

    return toCoopApplicationDetail(cooperative);
  }
}
