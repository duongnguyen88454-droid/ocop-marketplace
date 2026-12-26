import { ForbiddenException, Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { ListHtxBatchesQueryDto } from '../dto/list-htx-batches.query.dto.js';
import type { ProductInventorySummary } from '../interfaces/batch.interface.js';
import { toProductInventorySummary } from '../mappers/batch.mapper.js';
import { BatchesQueryRepository } from '../repositories/batches-query.repository.js';

/**
 * Use Case: HTX xem tổng quan tồn kho gom theo từng sản phẩm (`GET /api/v1/htx/batches`).
 */
@Injectable()
export class ListHtxBatchesUseCase {
  // Tiêm repository tìm HTX theo userId và repository tổng hợp tồn kho sản phẩm
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly batchesQueryRepository: BatchesQueryRepository,
  ) {}

  async execute(
    userId: string,
    query: ListHtxBatchesQueryDto,
  ): Promise<PaginatedResult<ProductInventorySummary>> {
    // Bước 1: Tìm hồ sơ HTX gắn với tài khoản đang đăng nhập (không có -> 403)
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    // Bước 2: Chuẩn hóa các tham số mặc định cho phân trang và ngưỡng cảnh báo kho
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const expiringInDays = query.expiringInDays ?? 7;
    const lowStockThreshold = query.lowStockThreshold ?? 20;

    // Bước 3: Truy vấn tổng hợp tồn kho theo từng sản phẩm (tự động loại các lô đã hết hạn)
    const { rows, total } =
      await this.batchesQueryRepository.findHtxInventorySummary({
        coopId: cooperative.id,
        keyword: query.keyword?.trim() || undefined,
        inventoryStatus: query.inventoryStatus,
        hasExpiringSoon: query.hasExpiringSoon,
        expiringInDays,
        lowStockThreshold,
        page,
        limit,
      });

    // Bước 4: Map từng dòng tổng hợp sang ProductInventorySummary (gắn inventoryStatus) và trả phân trang
    return {
      items: rows.map((row) =>
        toProductInventorySummary(row, lowStockThreshold),
      ),
      page,
      total,
    };
  }
}

