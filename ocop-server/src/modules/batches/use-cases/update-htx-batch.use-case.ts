import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { UpdateHtxBatchDto } from '../dto/update-htx-batch.dto.js';
import type { BatchResponse } from '../interfaces/batch.interface.js';
import {
  resolveClientBaseUrl,
  toBatchResponse,
} from '../mappers/batch.mapper.js';
import { BatchesCommandRepository } from '../repositories/batches-command.repository.js';

/**
 * Use Case: HTX điều chỉnh số lượng tồn kho (`remainingQty`) của 1 lô hàng (`PATCH /api/v1/htx/batches/:batchId`).
 * Nhận trực tiếp `coopId` từ `ApprovedHtxGuard` (`@CurrentCooperative()`).
 */
@Injectable()
export class UpdateHtxBatchUseCase {
  constructor(
    private readonly configService: ConfigService,
    private readonly batchesCommandRepository: BatchesCommandRepository,
  ) {}

  async execute(
    coopId: string,
    batchId: string,
    dto: UpdateHtxBatchDto,
  ): Promise<BatchResponse> {
    // Bước 1: Chạy Transaction có khóa pessimistic_write để kiểm tra tồn tại (404), quyền sở hữu (403), chưa hết hạn (409) và cập nhật remainingQty
    const { batch, hasTransactions } =
      await this.batchesCommandRepository.updateRemainingQtyWithLock(
        batchId,
        coopId,
        dto.remainingQty,
      );

    // Bước 2: Map sang BatchResponse kèm qrCodeUrl theo domain FE hiện tại
    const clientBaseUrl = resolveClientBaseUrl(this.configService);
    return toBatchResponse(batch, hasTransactions, 7, clientBaseUrl);
  }
}
