import { ForbiddenException, Injectable } from '@nestjs/common';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { CollectionSubmissionItem } from '../interfaces/collection.interface.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';

/**
 * Use Case: HTX rút sản phẩm khỏi chiến dịch (`PATCH /api/v1/htx/collections/:collectionId/products/:productId/withdraw`).
 */
@Injectable()
export class WithdrawCollectionProductUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly commandRepo: CollectionsCommandRepository,
  ) {}

  async execute(
    userId: string,
    collectionId: string,
    productId: string,
  ): Promise<CollectionSubmissionItem> {
    // Bước 1: Xác thực tài khoản có hồ sơ HTX đã được phê duyệt (không đạt -> 403)
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative || cooperative.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_APPROVED',
        message: 'Chỉ hợp tác xã đã được phê duyệt mới được thao tác',
      });
    }

    // Bước 2: Chạy Transaction rút sản phẩm (cho rút PENDING tự do; chặn 409 nếu APPROVED khi chiến dịch đang LIVE)
    return this.commandRepo.withdrawProduct(
      collectionId,
      cooperative.id,
      productId,
    );
  }
}

