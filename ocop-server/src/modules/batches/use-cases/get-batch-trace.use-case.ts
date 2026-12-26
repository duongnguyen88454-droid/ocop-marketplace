import { Injectable, NotFoundException } from '@nestjs/common';
import type { BatchTraceDetail } from '../interfaces/batch.interface.js';
import { toBatchTraceDetail } from '../mappers/batch.mapper.js';
import { BatchesQueryRepository } from '../repositories/batches-query.repository.js';

/**
 * Use Case: Truy xuất nguồn gốc công khai theo mã lô hàng (`GET /api/v1/trace/:batchCode`).
 * Không yêu cầu đăng nhập và không tiết lộ số lượng tồn kho nội bộ (`initialQty`/`remainingQty`).
 */
@Injectable()
export class GetBatchTraceUseCase {
  constructor(
    private readonly batchesQueryRepository: BatchesQueryRepository,
  ) {}

  async execute(batchCode: string): Promise<BatchTraceDetail> {
    // Bước 1: Chuẩn hóa mã lô từ URL
    const normalizedCode = batchCode.trim();
    if (!normalizedCode) {
      throw new NotFoundException({
        code: 'BATCH_NOT_FOUND',
        message: 'Không tìm thấy mã lô hàng trên hệ thống',
      });
    }

    // Bước 2: Truy vấn thông tin lô + sản phẩm + ảnh bìa + HTX + chứng nhận OCOP đã duyệt mới nhất
    const row =
      await this.batchesQueryRepository.findTraceByBatchCode(normalizedCode);
    if (!row) {
      throw new NotFoundException({
        code: 'BATCH_NOT_FOUND',
        message: 'Không tìm thấy mã lô hàng trên hệ thống',
      });
    }

    // Bước 3: Map sang BatchTraceDetail (tự tính cờ isExpired) và trả về
    return toBatchTraceDetail(row);
  }
}

