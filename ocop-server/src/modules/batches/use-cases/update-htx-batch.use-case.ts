import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { UpdateHtxBatchDto } from '../dto/update-htx-batch.dto.js';
import type { BatchResponse } from '../interfaces/batch.interface.js';
import {
  resolveClientBaseUrl,
  toBatchResponse,
} from '../mappers/batch.mapper.js';
import { BatchesCommandRepository } from '../repositories/batches-command.repository.js';

/**
 * Use Case: HTX điều chỉnh số lượng tồn kho (`remainingQty`) của 1 lô hàng (`PATCH /api/v1/htx/batches/:batchId`).
 */
@Injectable()
export class UpdateHtxBatchUseCase {
  constructor(
    private readonly configService: ConfigService,
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly batchesCommandRepository: BatchesCommandRepository,
  ) {}

  async execute(
    userId: string,
    batchId: string,
    dto: UpdateHtxBatchDto,
  ): Promise<BatchResponse> {
    // Bước 1: Tìm hồ sơ HTX gắn với tài khoản đang đăng nhập (không có -> 403)
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    // Bước 2: Chạy Transaction có khóa pessimistic_write để kiểm tra tồn tại (404), quyền sở hữu (403), chưa hết hạn (409) và cập nhật remainingQty
    const updatedBatch =
      await this.batchesCommandRepository.updateRemainingQtyWithLock(
        batchId,
        cooperative.id,
        dto.remainingQty,
      );

    // Bước 3: Map sang BatchResponse kèm qrCodeUrl theo domain FE hiện tại
    const clientBaseUrl = resolveClientBaseUrl(this.configService);
    return toBatchResponse(updatedBatch, 7, clientBaseUrl);
  }
}

