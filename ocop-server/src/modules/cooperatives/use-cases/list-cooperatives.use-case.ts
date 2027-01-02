import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListCooperativesQueryDto } from '../dto/list-cooperatives.query.dto.js';
import type { CoopApplicationSummary } from '../interfaces/cooperative-admin.interface.js';
import { toCoopApplicationSummary } from '../mappers/cooperative.mapper.js';
import { CooperativesQueryRepository } from '../repositories/cooperatives-query.repository.js';

/**
 * Use Case: Lấy danh sách hồ sơ HTX cho Admin (`GET /api/v1/admin/cooperatives`).
 * Trả dữ liệu tóm tắt nhẹ (không kèm ảnh Base64) kèm tổng số bản ghi để phân trang.
 */
@Injectable()
export class ListCooperativesUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
  ) {}

  async execute(
    query: ListCooperativesQueryDto,
  ): Promise<PaginatedResult<CoopApplicationSummary>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { items, total } =
      await this.cooperativesQueryRepository.findApplications(
      {
        keyword: query.keyword?.trim() || undefined,
        status: query.status,
        page,
        limit,
      },
    );

    return {
      items: items.map(toCoopApplicationSummary),
      page,
      total,
    };
  }
}
