import { Injectable } from '@nestjs/common';
import type { DeletedBatchResult } from '../interfaces/batch.interface.js';
import { BatchesCommandRepository } from '../repositories/batches-command.repository.js';

/**
 * Use Case: HTX xóa lô hàng nhập sai khi chưa phát sinh xuất bán (`DELETE /api/v1/htx/batches/:batchId`).
 * Nhận trực tiếp `coopId` từ `ApprovedHtxGuard` (`@CurrentCooperative()`).
 */
@Injectable()
export class DeleteHtxBatchUseCase {
  constructor(
    private readonly batchesCommandRepository: BatchesCommandRepository,
  ) {}

  execute(coopId: string, batchId: string): Promise<DeletedBatchResult> {
    // Chạy Transaction có khóa pessimistic_write để kiểm tra tồn tại (404), quyền sở hữu (403), chưa xuất bán (409) rồi xóa lô
    return this.batchesCommandRepository.deleteBatchWithLock(batchId, coopId);
  }
}
