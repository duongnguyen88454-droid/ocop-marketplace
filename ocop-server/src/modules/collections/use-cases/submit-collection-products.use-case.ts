import { ForbiddenException, Injectable } from '@nestjs/common';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { SubmitCollectionProductsDto } from '../dto/submit-collection-products.dto.js';
import type { CollectionSubmissionItem } from '../interfaces/collection.interface.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';

/**
 * Use Case: HTX đăng ký sản phẩm tham gia chiến dịch (`POST /api/v1/htx/collections/:collectionId/products`).
 */
@Injectable()
export class SubmitCollectionProductsUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly commandRepo: CollectionsCommandRepository,
  ) {}

  async execute(
    userId: string,
    collectionId: string,
    dto: SubmitCollectionProductsDto,
  ): Promise<CollectionSubmissionItem[]> {
    // Bước 1: Xác thực tài khoản có hồ sơ HTX đã được phê duyệt (không đạt -> 403)
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative || cooperative.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_APPROVED',
        message: 'Chỉ hợp tác xã đã được phê duyệt mới được đăng ký chiến dịch',
      });
    }

    // Bước 2: Chạy Transaction đăng ký sản phẩm với khóa pessimistic_read và kiểm tra đủ 6 tiêu chí
    return this.commandRepo.submitProductsInTransaction(
      collectionId,
      cooperative.id,
      dto.productIds,
    );
  }
}

