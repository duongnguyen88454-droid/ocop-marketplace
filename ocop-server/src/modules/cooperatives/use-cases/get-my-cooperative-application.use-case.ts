import { Injectable, NotFoundException } from '@nestjs/common';
import type { CoopApplicationDetail } from '../interfaces/cooperative-admin.interface.js';
import { toCoopApplicationDetail } from '../mappers/cooperative.mapper.js';
import { CooperativesQueryRepository } from '../repositories/cooperatives-query.repository.js';

/**
 * Use Case: Lấy chi tiết hồ sơ HTX của chính tài khoản HTX đang đăng nhập (`GET /api/v1/htx/application`).
 * Không trả `destLat` và `destLng` (khớp `CoopApplicationDetail`).
 */
@Injectable()
export class GetMyCooperativeApplicationUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
  ) {}

  async execute(userId: string): Promise<CoopApplicationDetail> {
    const cooperative =
      await this.cooperativesQueryRepository.findDetailByUserId(userId);

    if (!cooperative) {
      throw new NotFoundException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã',
      });
    }

    return toCoopApplicationDetail(cooperative);
  }
}

