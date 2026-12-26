import { ForbiddenException, Injectable } from '@nestjs/common';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { DeletedBatchResult } from '../interfaces/batch.interface.js';
import { BatchesCommandRepository } from '../repositories/batches-command.repository.js';

/**
 * Use Case: HTX xóa lô hàng nhập sai khi chưa phát sinh xuất bán (`DELETE /api/v1/htx/batches/:batchId`).
 */
@Injectable()
export class DeleteHtxBatchUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly batchesCommandRepository: BatchesCommandRepository,
  ) {}

  async execute(userId: string, batchId: string): Promise<DeletedBatchResult> {
    // Bước 1: Tìm hồ sơ HTX gắn với tài khoản đang đăng nhập (không có -> 403)
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    // Bước 2: Chạy Transaction có khóa pessimistic_write để kiểm tra tồn tại (404), quyền sở hữu (403), chưa xuất bán (409) rồi xóa lô
    return this.batchesCommandRepository.deleteBatchWithLock(
      batchId,
      cooperative.id,
    );
  }
}

