import { Injectable, NotFoundException } from '@nestjs/common';
import type { PublicCooperativeProfile } from '../interfaces/cooperative-public.interface.js';
import { CooperativesQueryRepository } from '../repositories/cooperatives-query.repository.js';

/**
 * Use Case: Xem hồ sơ gian hàng công khai của HTX (`GET /api/v1/cooperatives/:coopId`, API #9).
 * Chỉ cho phép xem HTX đã `APPROVED` và tài khoản đại diện đang `ACTIVE`; ngược lại trả 404.
 */
@Injectable()
export class GetPublicCooperativeProfileUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
  ) {}

  async execute(coopId: string): Promise<PublicCooperativeProfile> {
    // Tìm hồ sơ HTX đã APPROVED + tài khoản ACTIVE và thống kê sản phẩm/lượt bán
    const profile =
      await this.cooperativesQueryRepository.findPublicProfileById(coopId);

    // Nếu HTX chưa được duyệt, bị khóa hoặc không tồn tại thì trả 404 Not Found
    if (!profile) {
      throw new NotFoundException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hợp tác xã hoặc hợp tác xã hiện không khả dụng',
      });
    }

    return profile;
  }
}
