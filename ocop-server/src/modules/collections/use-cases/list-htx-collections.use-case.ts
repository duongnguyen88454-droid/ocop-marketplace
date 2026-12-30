import { ForbiddenException, Injectable } from '@nestjs/common';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { HtxCollectionItem } from '../interfaces/collection.interface.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: HTX xem danh sách chiến dịch mở đăng ký kèm trạng thái sản phẩm HTX đã nộp (`GET /api/v1/htx/collections`).
 */
@Injectable()
export class ListHtxCollectionsUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly queryRepo: CollectionsQueryRepository,
  ) {}

  async execute(userId: string): Promise<HtxCollectionItem[]> {
    // Bước 1: Xác thực tài khoản có hồ sơ HTX đã được phê duyệt (không đạt -> 403)
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative || cooperative.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_APPROVED',
        message: 'Chỉ hợp tác xã đã được phê duyệt mới được xem chiến dịch',
      });
    }

    // Bước 2: Truy vấn danh sách chiến dịch đang kích hoạt kèm các sản phẩm chính HTX này đã đăng ký
    return this.queryRepo.listForHtx(cooperative.id);
  }
}

